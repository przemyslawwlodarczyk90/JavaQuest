// 12/11 @OneToOne: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Osoba ma jeden paszport, a paszport należy do jednej osoby. To dwie tabele, ale w Javie chcesz po prostu napisać `person.passport`. Zobacz, jak to połączyć i gdzie trafia klucz obcy.\n\nPo tej lekcji będziesz umieć:\n\n- wskazać stronę, która zapisuje połączenie,\n- ustawić obie strony bez pomyłki,\n- policzyć zapytania wysyłane przy liście,\n- wybrać między osobnym kluczem a `@MapsId`.' },
    2: { t: 'To połączenie dwóch encji: jeden wiersz pasuje najwyżej do jednego wiersza w drugiej tabeli.\n\nNajważniejsze pytanie brzmi: **w której tabeli jest klucz obcy?** Ta strona jest **właścicielem** relacji. Tylko ona zapisuje połączenie w bazie.\n\nOd typu osadzalnego różni się tym, że obie strony mają własne tabele i numery. Każdą można znaleźć i zapisać osobno.' },
    3: { t: 'Na basenie dostajesz kluczyk z numerem szafki. Numer jest zapisany **na kluczyku**, a nie na drzwiach twojego domu.\n\nTak samo w bazie: połączenie zapisane jest w jednym miejscu. Druga strona może je tylko odczytać. Gdyby było zapisane w dwóch miejscach, mogłyby sobie przeczyć.' },
    4: { t: 'Wszystkie opisują relację jeden do jednego, ale inaczej układają tabele. Szukaj na rysunku kolumny z kluczem obcym, bo ona mówi, kto jest właścicielem:' },
    5: { t: 'Najprostsza wersja: tylko osoba zna swój paszport. Kolumna nazwie się `passport_id`; inną nazwę podasz w `@JoinColumn(name = "…")`.\n\nHibernate 6 sam doda do niej `UNIQUE`, więc drugi właściciel tego samego paszportu dostanie wyjątek:' },
    6: { t: 'Czytelnik i karta znają się nawzajem. Klucz obcy leży w `card`, więc to `card.owner` decyduje o zapisie. `mappedBy = "owner"` podaje nazwę **pola w Javie**, a nie kolumny. Metoda ustawia **obie** strony naraz:' },
    7: { t: '- `cascade = CascadeType.ALL`: zapisując czytelnika, zapisujesz też jego kartę.\n- `orphanRemoval = true`: `card = null` usuwa wiersz karty.\n- `optional = false`: połączenie jest obowiązkowe, kolumna dostanie `NOT NULL`.\n\nKaskady używaj dla części, która bez właściciela nie ma sensu, i tylko **od całości do części**. Kaskada usuwania z karty na czytelnika skasowałaby człowieka razem z plastikiem.' },
    8: { t: '`@OneToOne` domyślnie wczytuje drugą stronę **od razu**.\n\n- `find` zrobi to jednym zapytaniem ze złączeniem.\n- `from Person` wyśle jedno zapytanie po listę i **po jednym na każdy paszport**. Dla 100 osób to 101 zapytań.\n\nPomaga `left join fetch p.passport` albo `fetch = FetchType.LAZY`. Zacznij od `LAZY` w encji, bo zapytanie umie wczytywanie dodać, ale nie umie go wyłączyć.' },
    9: { t: 'Konto i profil, zamówienie i faktura, pracownik i służbowy laptop.\n\nCzęsto jednak wystarczy jedna tabela. Osobna ma sens, gdy dane są rzadko potrzebne, duże, opcjonalne albo mają inne zasady dostępu.\n\nKlucz obcy daj stronie, która powstaje **później**. Faktura powstaje po zamówieniu, więc to ona wskazuje na zamówienie. Zapytaj też, czy zawsze będzie jeden: gdy firma planuje drugi telefon, od razu wybierz `@OneToMany`.' },
    10: { t: '- `LAZY` po stronie `mappedBy` **nie działa**: Hibernate musi sprawdzić, czy wiersz istnieje, więc i tak pyta. Leniwa może być strona z kluczem obcym.\n- Wymiana karty w jednej transakcji: `INSERT` nowej idzie przed `DELETE` starej i trafia na `UNIQUE`. Pomaga `flush` pomiędzy.\n- `select p.passport.number from Person p` pomija osoby **bez** paszportu.\n- Tabela utworzona ręcznie nie ma `UNIQUE`, jeśli go nie wpiszesz.\n- `toString` wypisujące drugą stronę w obu klasach kończy się `StackOverflowError`.' },
    11: { t: 'Oba wiersze się zapiszą, ale karta nie będzie miała właściciela. Wyjątku nie zobaczysz, a w tej samej sesji wszystko będzie wyglądać dobrze. Dlatego test relacji musi czytać dane w **nowej** sesji:' },
    12: { t: 'Metoda pomocnicza robi to za ciebie i pilnuje też obiektów w pamięci. Gdy pole `card` jest prywatne, nikt nie ustawi tylko jednej strony:' },
    13: { t: 'Profil konta numer 7 też może mieć numer 7. Klucz główny profilu jest wtedy zarazem kluczem obcym:\n\n- nie ma dodatkowej kolumny,\n- drugi profil tego samego konta jest niemożliwy,\n- profil znajdziesz, znając numer konta: `find(Profile.class, 7)`.\n\nTo dobry wybór, gdy część nigdy nie zmienia właściciela. Laptop, który przechodzi od osoby do osoby, potrzebuje własnego numeru, bo klucza głównego się nie zmienia.\n\nNie dodawaj tu `@GeneratedValue`: profil przejmuje numer z konta:' },
    14: { t: '- Znajdź stronę z kluczem obcym, bo tylko ona zapisuje połączenie.\n- Przy dwóch stronach napisz jedną metodę, która ustawia obie.\n- Reguły „jeden do jednego” pilnuje `UNIQUE` w bazie, a nie sama adnotacja.\n- Listy pobieraj z `join fetch` albo od razu jako rekordy.\n- Część na stałe związana z całością może mieć jej numer: `@MapsId`.' },
  },
  o: {
    1: { C: 'Wiele wierszy pasuje do wielu', D: 'Jedna encja zajmuje dwie tabele' },
    2: { B: 'W trzeciej tabeli łączącej', C: 'W obu tabelach, po jednym' },
    3: { C: 'Ta, którą zapisano jako drugą', D: 'Ta, która ma kaskadę' },
    4: { D: 'Wyjątek: paszport nie został wczytany' },
    5: { D: 'Zapisze się paszport bez numeru' },
    6: { A: 'Usunięcie osoby usunie też paszport', B: 'Odczyt osoby pobierze też paszport', C: 'Jeden paszport będzie mógł mieć kilku właścicieli' },
    7: { D: 'Powstanie kopia paszportu dla Olka' },
    8: { A: 'Nic, adnotacja @OneToOne tego pilnuje', B: 'Hibernate doda UNIQUE przy pierwszym zapisie', D: 'Odczyt osoby zawsze zwróci null' },
    10: { A: 'Paszport zapisze się sam', B: 'Paszport będzie wczytywany leniwie', C: 'Paszportu nie da się już zmienić' },
    12: { D: 'Paszport zniknie, a klucz w person zostanie' },
    13: { A: 'Kolumna w tabeli member nazywa się owner', C: 'Tabela card nazywa się owner', D: 'Member jest właścicielem relacji' },
    14: { A: 'Brakuje @JoinColumn w Member', B: 'Kolumna nie ma jeszcze UNIQUE', C: 'mappedBy wymaga nazwy klasy' },
    17: { A: 'Hibernate wywołuje ją przy zapisie', C: 'Wysyła jedno polecenie zamiast dwóch', D: 'Zastępuje kaskadę' },
    21: { A: 'Niczym, to dwie nazwy tego samego', C: 'Pierwsze działa tylko przy usuwaniu właściciela', D: 'Drugie usuwa tylko klucz obcy' },
    22: { A: 'Tylko przez join fetch', B: 'Po wywołaniu Hibernate.initialize', C: 'Przy pierwszym użyciu (LAZY)' },
    26: { A: 'mappedBy nie przyjmuje parametru fetch', B: 'Baza zawsze zwraca obie tabele', C: 'Klucz obcy jest po stronie mappedBy' },
    27: { B: 'Po stronie z mappedBy', C: 'Po żadnej, trzeba zawsze join fetch', D: 'Po stronie z kaskadą' },
    28: { A: 'Dodać fetch = LAZY i cascade', B: 'Zamknąć sesję zaraz po odczycie', D: 'Dodać UNIQUE do klucza obcego' },
    29: { A: 'Zapisuje relację jako Map', C: 'Kopiuje pola z drugiej encji', D: 'Tworzy trzecią tabelę z parami numerów' },
    31: { B: 'Tylko przez join konta i profilu', C: 'find(Account.class, 7) i zapytanie o klucz', D: 'Najpierw trzeba poznać numer profilu' },
    32: { A: 'Dla konta i jego ustawień', B: 'Dla zamówienia i jego faktury', D: 'Dla części usuwanej razem z całością' },
    33: { A: 'Nic, trzeba dodać UNIQUE', C: 'Dopiero sprawdzenie w Javie', D: 'optional = false' },
    34: { A: 'passport', B: 'person_passport', C: 'id_passport' },
    35: { B: 'Łączy obie tabele w jedną', C: 'Włącza JOIN zamiast osobnych zapytań', D: 'Oznacza stronę bez klucza obcego' },
    37: { C: 'join fetch p.passport d', D: 'from Passport d join d.person p' },
    38: { C: 'Hibernate otworzy nową sesję' },
    39: { C: '@OneToOne z @MapsId', D: '@ElementCollection' },
    40: { A: 'Zawsze, gdy w Javie są dwie klasy', B: 'Gdy dane są zawsze potrzebne razem', D: 'Gdy tabela ma więcej niż pięć kolumn' },
    41: { D: 'Kolumny phone i phone2' },
    42: { A: 'Dowolnie wielu', B: 'Dwóch, po jednym z każdej strony', C: 'Wielu, jeśli pole jest LAZY' },
    43: { B: 'Nie, potrzebne są dwie encje', C: 'Tak, ale tylko z trzecią tabelą', D: 'Tylko przy @ManyToOne' },
    44: { A: 'Wypisze każdy obiekt raz', B: 'Wypisze null po drugiej stronie', D: 'LazyInitializationException' },
    45: { A: 'JSON pominie relację', C: 'Karta zapisze się drugi raz w bazie', D: 'Żaden, biblioteka wykryje powtórzenie' },
    46: { A: 'Konto', B: 'Bez różnicy, baza ustali kolejność', C: 'Klucz obcy w tabeli kont' },
    47: { B: 'Części w stronę całości', C: 'Obu stronom, dla pewności', D: 'Tylko stronie z kluczem obcym' },
    48: { A: 'Usunie samą kartę', D: 'Ustawi czytelnikowi card na null' },
    49: { A: 'Klucz obcy w wierszu osoby', C: 'Nic, trzeba wywołać merge na paszporcie', D: 'Powstanie nowy paszport CD2' },
    50: { A: 'Numer w wierszu starego paszportu', C: 'Kolumna person_id w passport' },
    53: { C: 'Tak, bo pytamy o pole paszportu', D: 'Nie, bo najpierw wykona osobny SELECT' },
    55: { B: 'Na brak kaskady po stronie paszportu', C: 'Na leniwe wczytanie paszportu', D: 'Na zmianę klucza głównego paszportu' },
    56: { A: 'Relacja jest LAZY', B: 'Kaskada zapisała paszport dwa razy', D: 'mappedBy jest po złej stronie' },
    57: { A: 'Bierze nowszy wiersz', D: 'Zwraca null, bo nie umie wybrać' },
    58: { A: 'Baza usunie nadmiarowe wiersze', B: 'Reguła obejmie tylko nowe wiersze', C: 'Powtórki dostaną NULL' },
    59: { B: 'Nic, Hibernate przeliczy numery', C: 'Dodać kolumnę account_id', D: 'Przepisać konta pod numery profili' },
    60: { A: 'Odpowiedzieć błędem 404 dla konta', B: 'Zwrócić tekst „null”', D: 'Utworzyć pusty profil przy odczycie' },
    61: { A: 'Tak, potem nie da się jej dodać', C: 'Tak, bo wysyła mniej zapytań', D: 'Nie, Hibernate jej nie zaleca nigdy' },
    62: { A: 'Zapis klucza obcego', B: 'Generowanie numerów', C: 'Kolejność kolumn w tabeli' },
    63: { B: 'Osobę, do której należy', C: 'Wszystkie pola razem z relacją', D: 'Sam numer id z bazy' },
    64: { A: 'Nic, odczyt sięga do bazy', B: 'Że paszport zapisał się dwa razy', D: 'Że numer paszportu jest za krótki' },
    65: { A: 'Dodam mappedBy w Passport', C: 'Usunę klucz obcy z tabeli', D: 'Zmienię relację na LAZY' },
    66: { A: 'Wyjątek o pustym kluczu obcym', B: 'Jeden INSERT do obu tabel', C: 'Dwa INSERT w odwrotnej kolejności' },
    67: { B: 'Razem w person, z @Basic(LAZY)', C: 'Razem w person jako tekst Base64', D: 'Osobno, relacja EAGER' },
    68: { A: 'Jedna tabela, w której wszystkie pola są NOT NULL', B: '@Embeddable z danymi faktury', D: '@OneToOne(optional = false) w zamówieniu' },
    69: { A: 'Zamówienie, bo jest ważniejsze', C: 'Obie strony, dla szybszego odczytu', D: 'Ta z krótszym kluczem głównym' },
    70: { A: 'Nic, przyspieszają odczyt z obu stron', B: 'Baza zabrania pętli kluczy obcych', C: 'Obie muszą mieć tę samą nazwę' },
    71: { C: 'Błąd przy starcie', D: 'Trzecia tabela z parami numerów' },
    72: { A: 'Tak, inaczej JOIN jest wolny', B: 'Tak, bo UNIQUE działa tylko przy zapisie', D: 'Nie, klucze obce zawsze mają indeks' },
    73: { A: 'Zwiększę pulę połączeń', C: 'Dodam indeks na passport.id', D: 'Zmienię @OneToOne na EAGER' },
    74: { A: 'LAZY nie działa przy @OneToOne', B: 'Paszport nie istnieje w bazie', C: 'Trzeba wrócić do EAGER' },
    75: { B: 'from Person z EAGER', C: 'from Passport, a potem find osoby', D: 'select p.passport from Person p' },
    76: { A: 'Nie, encja ma najwyżej jedną taką relację', B: 'Tak, jeśli oba mają mappedBy', D: 'Tak, ale w jednej kolumnie' },
    77: { A: 'Encje z relacją muszą mieć dłuższe nazwy', C: 'H2 nie obsługuje @OneToOne', D: 'Tabela profile musi powstać pierwsza' },
    78: { A: 'Jednym DELETE z JOIN', B: 'DELETE osoby i UPDATE paszportu', C: 'Dwoma DELETE w dowolnej kolejności' },
    79: { B: 'find(Member.class, id)', C: 'refresh(member)', D: 'new Member() bez numeru' },
    80: { A: 'Jedną, reszta to zastępcy', B: 'Dwie, EAGER działa na jeden poziom', D: 'Sześć, bo każdą wczyta dwa razy' },
    81: { A: 'Tak, przez join zamiast join fetch', C: 'Tak, wystarczy left join', D: 'Tak, przez setMaxResults(1)' },
    82: { A: 'Klasa i uczniowie', C: 'Student i przedmioty' },
    83: { B: 'Zapis konta z profilem jest krótszy', C: 'Klucz obcy nie jest potrzebny', D: 'Profil i konto nie muszą być w transakcji' },
    84: { D: 'Hibernate ponowi drugi zapis' },
    85: { A: 'Hibernate ustawi zapisy w kolejce', C: 'Drugi zapis nadpisze pierwszy', D: 'Sprawdzenie find przed zapisem' },
    86: { A: 'Zawsze imię, bo pole wczyta dane', B: 'Wyjątek o braku getName()', C: 'Numer właściciela' },
    87: { B: 'Encja, która powstała pierwsza', C: 'Strona z mappedBy', D: 'Encja z większą liczbą pól' },
    88: { A: 'Bo klucz obcy nie ma indeksu', B: 'Bo LAZY blokuje obie tabele', D: 'Bo złączenie pobiera wiersze podwójnie' },
    89: { A: 'Zawsze osobny, jest prostszy', C: 'Zawsze @MapsId, oszczędza kolumnę', D: '@MapsId, gdy część zmienia właściciela' },
    90: { A: 'Usuwa właściciela bez części', B: 'Ustawia klucz obcy na NULL', C: 'Usuwa część tylko razem z właścicielem' },
    91: { B: 'Setter tylko po stronie mappedBy', C: 'Dwa settery wołane przez kontroler', D: 'UPDATE klucza w natywnym SQL' },
    92: { A: 'Relacja staje się leniwa', B: 'Hibernate nie musi porównywać pola', D: 'Karta zapisze się bez kaskady' },
    93: { A: 'Czy karta ma już numer', C: 'Czy relacja jest LAZY', D: 'Czy zapytanie używa left join' },
    94: { A: '@OneToOne(cascade = ALL) przy owner', B: 'orphanRemoval = true przy card', C: 'mappedBy przy owner' },
    95: { B: 'Zmianę relacji na LAZY', C: 'Trzecią tabelę łączącą', D: 'Dwa osobne find' },
    96: { D: '@OneToOne i dopisywanie kodów po przecinku' },
    97: { A: 'Czy kolumny są w kolejności pól', C: 'Czy obie tabele mają klucz obcy', D: 'Czy nazwy tabel są w liczbie mnogiej' },
    98: { B: '@OneToOne @JoinColumn(name = "owner")', C: '@OneToOne(mappedBy = "card")' },
    100: { A: 'Dane jeden do jednego zawsze warto dzielić', B: 'Obie strony po równo zapisują relację', D: 'Relacja wymaga tego samego numeru w obu tabelach' },
  },
  w: {
    1: 'Przykład: osoba i jej aktualny paszport. Słowo „najwyżej” jest ważne, bo ktoś może paszportu nie mieć. Jeden wiersz do wielu to @OneToMany, a wiele do wielu to @ManyToMany.',
    2: 'Pole jest w klasie Person, więc kolumna passport_id powstaje w tabeli person. Tabela passport nic o osobie nie wie. Dwa klucze naraz mogłyby sobie przeczyć, dlatego jest jeden.',
    3: 'Nazywa się ją właścicielem relacji, bo połączenie to po prostu wartość w jej kolumnie. mappedBy oznacza coś odwrotnego: „szukaj połączenia po drugiej stronie”. Kolejność zapisu nie ma znaczenia.',
    4: 'Hibernate sam złączył tabele przy find, bo relacja jest domyślnie EAGER. Paszport był więc gotowy, zanim o niego zapytano. Przy LAZY wynik byłby ten sam, tylko z drugim zapytaniem.',
    5: 'Bez kaskady musisz zapisać oba obiekty, bo Hibernate nie zgaduje, czy nowy paszport to celowy wpis. Tabela person potrzebuje jego numeru, a tego jeszcze nie ma. Zapisz paszport albo dodaj kaskadę.',
    6: 'Wystarczy wtedy jeden persist dla osoby. PERSIST dotyczy tylko zapisu: usuwanie to REMOVE, a sposób odczytu ustala fetch. Reguły jednego właściciela kaskada nie zmienia.',
    7: 'Hibernate 6 dodał UNIQUE do kolumny passport_id, więc baza odrzuca drugi wiersz z tym samym numerem. Ala niczego nie traci, a transakcja Olka się cofa. Paszport trzeba by najpierw odpiąć.',
    8: 'Adnotacja opisuje, co zakładasz, ale nie pilnuje danych w istniejącej tabeli. Drugi zapis przejdzie bez błędu. Dopisz UNIQUE w migracji, wcześniej sprawdzając, czy powtórek już nie ma.',
    9: 'Kolumna passport_id jest pusta, więc pole też. To zwykła sytuacja, a nie błąd: relacja jest domyślnie opcjonalna. Kod wypisujący numer musi więc sprawdzić, czy paszport istnieje.',
    10: 'Kolumna klucza obcego dostanie NOT NULL, a zapis osoby bez paszportu się nie uda. Zapisu paszportu to nie załatwia, od tego jest kaskada. Istniejącą tabelę zmień migracją.',
    11: 'Usunął się tylko wiersz osoby, w którym był klucz obcy, więc nic nie stało na przeszkodzie. Paszport został bez właściciela. Jeśli ma znikać razem z osobą, dodaj CascadeType.REMOVE.',
    12: 'Klucz obcy w person nie może wskazywać na nieistniejący wiersz, więc baza odmawia i nic się nie usuwa. Najpierw odepnij paszport: person.passport = null. Kolejność ma tu znaczenie.',
    13: 'W mappedBy podajesz nazwę pola Javy z drugiej encji. To znak, że ta strona klucza nie ma i tylko odczytuje połączenie. Bez niego Hibernate utworzyłby drugi, niezależny klucz.',
    14: 'Hibernate szuka pola w klasie Card, a ono nazywa się owner. Kolumna owner_id istnieje tylko w bazie. Nazwę kolumny podaje się w @JoinColumn, po stronie właściciela.',
    15: 'Karta się zapisała dzięki kaskadzie, ale z pustym owner_id, bo strona mappedBy nie zapisuje połączenia. W tej samej sesji wszystko wyglądałoby dobrze. Prawdę pokazuje dopiero nowa sesja.',
    16: 'card.owner zapisało klucz, a kaskada zapisała kartę razem z czytelnikiem. Obie rzeczy są potrzebne: sama kaskada dałaby wiersz bez właściciela. Dlatego zmianę powierzamy jednej metodzie.',
    17: 'Obiekty w pamięci i wiersze w bazie mówią wtedy to samo, a autor kolejnego ekranu nie musi wiedzieć, gdzie jest klucz. To zwykła metoda Javy, Hibernate o niej nie wie.',
    18: 'Karta bez właściciela to „sierota”, więc Hibernate usuwa jej wiersz przy commit. Bez orphanRemoval zostałaby w tabeli z pustym owner_id. Czytelnik pozostaje bez zmian.',
    19: 'INSERT nowej karty idzie przed usunięciem starej, bo Hibernate trzyma stałą kolejność poleceń. Przez chwilę dwie karty mają tego samego właściciela i UNIQUE protestuje. Wywołaj flush po giveCard(null).',
    20: 'flush usunął starą kartę, zanim powstała nowa, więc miejsce w UNIQUE było już wolne. Całość nadal jest jedną transakcją: błąd przy K2 przywróciłby też K1.',
    21: 'Oba usuwają część, gdy znika właściciel. orphanRemoval reaguje dodatkowo na card = null i na podmianę karty, a CascadeType.REMOVE zostawiłoby wtedy wiersz w tabeli.',
    22: 'Tak ustala JPA dla relacji kończących się na „One”. Dla @OneToMany jest odwrotnie: tam domyślne jest LAZY. Dlatego przy @OneToOne i @ManyToOne warto wpisać LAZY samodzielnie.',
    23: 'Jedno po listę osób i po jednym na każdy paszport: 1 + 3. To problem N+1, który przy tysiącu osób daje 1001 zapytań. W teście z trzema wierszami nikt tego nie poczuje.',
    24: 'join fetch pobiera paszporty w tym samym zapytaniu i od razu ustawia pole. left jest tu ważne: bez niego zniknęłyby osoby bez paszportu. Samo join bez fetch paszportów by nie wczytało.',
    25: 'find sam buduje SQL i od razu łączy tabele. Zapytania HQL Hibernate wykonuje tak, jak je napisano, a brakujące paszporty dobiera osobno. Dlatego problem N+1 dotyczy list z HQL.',
    26: 'Pole ma być null albo obiektem, a klucz jest w drugiej tabeli. Zastępca nie może udawać braku, więc Hibernate musi zapytać. Skoro już pyta, wczytuje od razu cały wiersz.',
    27: 'Klucz obcy jest już w wierszu, więc wiadomo, czy druga strona istnieje, i można wstawić zastępcę. Kaskada nie ma z tym związku. To kolejny powód, by wiedzieć, gdzie leży klucz.',
    28: 'Relacja w jedną stronę jest prostsza: nie ma czego pilnować ani doczytywać. Kartę znajdziesz krótkim zapytaniem po właścicielu. LAZY po tej stronie nic nie da, a indeks nie zmniejszy liczby zapytań.',
    29: 'Profil ma wtedy ten sam numer co konto, więc osobna kolumna account_id z UNIQUE jest zbędna. Nazwa mówi „mapuje Id”, a nie „zapisuje jako Map”. Numeru nie nadajesz, przejmuje go z konta.',
    30: 'Profil przejął numer konta, mimo że jest pierwszym profilem w tabeli. Dlatego przy @MapsId nie dodaje się @GeneratedValue. Numer pojawia się po flush, gdy konto ma już swój.',
    31: 'Numery są te same, więc wystarczy zwykłe find po kluczu, bez złączenia. Gdyby profil miał własny numer, trzeba by zapytania po koncie. Brak profilu to nadal null.',
    32: 'Klucza głównego się nie zmienia, więc laptop nie mógłby przejść do innej osoby. Ustawienia konta czy faktura na stałe należą do jednej całości i tam wspólny numer pasuje.',
    33: 'Oba miałyby ten sam numer, a klucz główny jest niepowtarzalny z definicji. Osobne UNIQUE nie jest potrzebne. Samo sprawdzenie w Javie mogłoby przepuścić dwa zapisy naraz.',
    34: 'To nazwa pola, podkreślnik i nazwa klucza drugiej encji. Inną podasz w @JoinColumn(name = …). Zmiana nazwy pola w Javie zmieni więc oczekiwaną kolumnę: uważaj przy porządkach w kodzie.',
    35: 'Ustawisz w niej nazwę, NOT NULL czy UNIQUE. Bez niej też zadziała, z domyślną nazwą. Słowo Join myli: ta adnotacja opisuje kolumnę, a nie sposób pobierania danych.',
    36: 'Kropka w select robi zwykłe złączenie, które pomija osoby bez paszportu, więc Olek znika z wyniku. Błędu nie ma, tylko krótsza lista. Napisz left join p.passport d i wybierz d.number.',
    37: 'left join zostawia osobę, a w miejscu numeru daje null. Zwykłe join, także z fetch, pomija osoby bez pary, a where … is null pokazuje wyłącznie je. Kod musi być gotowy na null.',
    38: 'Właściciela nikt nie wczytał, a zamknięta sesja nie może tego zrobić. toString wymaga danych, więc zastępca zgłasza wyjątek. Pobierz go w zapytaniu przez join fetch.',
    39: 'Jedna tabela, bez złączenia i bez osobnego zapisu. Skoro adres jest zawsze potrzebny razem z klientem, osobny wiersz tylko dokłada pracy. Relacja ma sens, gdy adres żyje własnym życiem.',
    40: 'Lista klientów nie musi wtedy wczytywać na przykład długiego życiorysu. Dane zawsze czytane razem lepiej trzymać w jednym wierszu. Sama liczba kolumn nie jest powodem do podziału.',
    41: 'Zmiana z 1:1 na 1:N później wymaga pracy w bazie i w kodzie: trzeba zdjąć UNIQUE i zamienić pole na listę. Kolumny phone i phone2 skończą się przy trzecim telefonie.',
    42: 'Kolumna mentor_id jest UNIQUE, więc ten sam mentor może się w niej pojawić raz. Zwykle to nie to, czego chcesz. Dla wielu uczniów użyj @ManyToOne, które UNIQUE nie dodaje.',
    43: 'Klucz obcy prowadzi wtedy do tej samej tabeli, np. mentor_id do employee. Trzecia tabela jest zbędna. Pamiętaj tylko, że ktoś na górze mentora nie ma, więc kolumna musi pozwalać na NULL.',
    44: 'Metody wołają się nawzajem bez końca, aż skończy się stos. Zdarza się to nawet przy zwykłym logowaniu obiektu. Wypisuj najwyżej numer drugiej strony, a najlepiej pomiń relację.',
    45: 'Biblioteka JSON idzie za polami tak samo jak toString, więc wpada w pętlę. Zwróć rekord z polami, które są potrzebne klientowi. Przy okazji nie wyślesz przypadkiem danych, których nie powinien widzieć.',
    46: 'Profil ma klucz obcy do konta, więc konto musi istnieć, dopóki istnieje profil. Usunięte jako pierwsze wywołałoby błąd klucza obcego. Z kaskadą Hibernate sam zachowa tę kolejność.',
    47: 'Osoba jest całością, paszport jej częścią, więc zapis i usuwanie idą od osoby. W drugą stronę usunięcie karty skasowałoby czytelnika. O kierunku decyduje sens danych, a nie miejsce klucza.',
    48: 'Hibernate zrobi dokładnie to, co mówi kaskada, i nie zapyta. Częsty i bolesny błąd, bo ginie człowiek razem z historią. Kaskada usuwania ma sens tylko od całości do części.',
    49: 'Paszport to śledzona encja, więc Hibernate wyśle UPDATE do tabeli passport, bez merge. To, że doszedłeś do niego przez osobę, nie ma znaczenia. Klucz obcy zostaje ten sam.',
    50: 'Przepinasz połączenie, a ono jest zapisane w kolumnie osoby. Wiersze obu paszportów się nie zmieniają. Stary zostaje w tabeli, jeśli go nie usuniesz albo nie włączysz orphanRemoval.',
    51: 'Zmieniło się tylko połączenie: Ala wskazuje teraz na CD2. Stary paszport nadal istnieje, tylko nikt go nie używa. Po latach takich wierszy zbiera się dużo, więc zdecyduj, co z nimi robić.',
    52: 'Kropka prowadzi przez relację, a złączenie dopisuje Hibernate. W warunku where to wygodne i bezpieczne, bo osoba bez paszportu i tak nie pasuje. Uważaj dopiero w select.',
    53: 'Warunek dotyczy samego numeru, a ten jest już w wierszu osoby. Złączenie jest potrzebne dopiero dla innych pól, np. number. Podejrzyj SQL w logu, by to potwierdzić.',
    54: 'Klucz jest w tabeli card, więc Hibernate robi left join do niej i wybiera czytelników bez pary. Ala ma kartę, zostaje Olek. Takie zapytanie dobrze pokazuje braki w danych.',
    55: 'Hibernate może wysłać UPDATE Olka przed UPDATE Ali, a wtedy UNIQUE na chwilę widzi dwa razy to samo. Najpierw ustaw null u Ali i zrób flush, potem przypisz Olkowi. Transakcja nadal jest jedna.',
    56: 'Reguły pilnuje baza, a nie adnotacja. Tabelę mógł utworzyć stary skrypt albo wiersze dodał inny program. Sprawdź ograniczenia w bazie, a nie tylko kod encji.',
    57: 'Pole może trzymać jeden obiekt, a wybór pierwszego z brzegu ukryłby błąd w danych. Wyjątek pojawia się dopiero przy tej jednej osobie. Napraw dane i dodaj UNIQUE.',
    58: 'Baza nie wie, który wiersz jest właściwy, więc odmawia całej zmiany i niczego nie usuwa. Najpierw znajdź powtórki przez GROUP BY … HAVING COUNT(*) > 1, popraw je i spróbuj ponownie.',
    59: 'Zmienia się klucz główny profilu, więc także wszystko, co na niego wskazywało. Numery kont zostają, bo zależą od nich inne tabele. Zrób kopię zapasową i sprawdź liczbę wierszy przed i po.',
    60: 'Brak profilu to normalna sytuacja, więc klient ma ją rozpoznać z opisu API. 404 znaczyłoby, że nie ma konta. Odczyt nie powinien też niczego tworzyć w bazie.',
    61: 'Druga strona to dodatkowy kod do pilnowania i często dodatkowe zapytania, bo LAZY tam nie działa. Dodać ją później jest łatwo: tabela się nie zmienia, dochodzi tylko pole z mappedBy.',
    62: '@Data tworzy te metody ze wszystkich pól, więc każda strona woła drugą bez końca. Wyklucz pole relacji albo nie używaj @Data przy encjach. Zwykłe @Getter jest bezpieczne.',
    63: 'Jest unikalny i znany przed zapisem, więc nie zmienia się w trakcie życia obiektu. id pojawia się dopiero po zapisie, a relacja może wczytywać dane albo wpaść w pętlę.',
    64: 'Dostaniesz obiekt z pamięci, z polem ustawionym przed chwilą, więc test przejdzie nawet przy złej stronie relacji. Czytaj w nowej sesji albo wywołaj wcześniej flush i clear.',
    65: 'Osoba wskazuje na obiekt, który nie ma jeszcze wiersza, więc klucza obcego nie da się wpisać. „Transient” znaczy tu nowy, nieznany sesji. LAZY i mappedBy nie mają na to wpływu.',
    66: 'Numer paszportu nie był znany przy zapisie osoby, więc trzeba go później dopisać. Przy opcjonalnej relacji zadziała, ale z dodatkową pracą. Zapisuj paszport jako pierwszy albo użyj kaskady.',
    67: 'Lista osób nie wczyta wtedy megabajtów. Klucz niech leży tak, by LAZY zadziałało. @Basic(LAZY) wymaga dodatkowego przetwarzania klas, a Base64 jeszcze powiększa dane. Często lepszy jest magazyn plików.',
    68: 'Faktura powstaje później i ma własny numer oraz zasady, więc przez pewien czas jej nie ma. Kolumny NOT NULL albo sztuczna faktura na zero zmusiłyby do wpisywania nieprawdy.',
    69: 'Nie trzeba wtedy zmieniać wiersza zamówienia, a kolumna w fakturze może być NOT NULL, bo zamówienie już istnieje. Dwa klucze naraz mogłyby sobie przeczyć.',
    70: 'Osoba może wskazywać na paszport, który wskazuje na kogoś innego, i nie wiadomo, kto ma rację. Połączenie trzymaj w jednym miejscu. Do odczytu z drugiej strony wystarczy mappedBy.',
    71: 'Hibernate traktuje każde pole jak osobną relację, więc powstają dwie kolumny. Błędu nie zobaczysz. Dopiero mappedBy mówi, że to ta sama relacja widziana z drugiej strony.',
    72: 'Baza musi szybko sprawdzić, czy wartość już jest, więc UNIQUE samo tworzy indeks i zapytania też z niego korzystają. Zwykły klucz obcy bez UNIQUE w PostgreSQL indeksu sam nie dostaje.',
    73: 'To N+1: wina liczby zapytań, a nie szybkości jednego. Indeks na kluczu głównym już jest. Dla listy często wystarczą dwa pola: imię i numer paszportu, pobrane od razu jako rekord.',
    74: 'LAZY tylko odsłoniło miejsce, które polegało na wczytywaniu wszystkiego. Pobierz paszport w zapytaniu tam, gdzie jest potrzebny. Powrót do EAGER ukryłby problem i spowolnił inne ekrany.',
    75: 'Jedno zapytanie i tylko dwa potrzebne pola, a left join zostawia osoby bez paszportu. from Person wczytuje całe encje, a paszporty osobno. select p.passport zgubiłoby imiona.',
    76: 'To dwie niezależne relacje: powstaną kolumny passport_id i licence_id, każda z własnym UNIQUE. Osoba może mieć oba dokumenty, jeden albo żaden.',
    77: 'Baza czyta user jako własne polecenie, a nie nazwę tabeli. W PostgreSQL jest tak samo. Użyj innej nazwy, np. Account, albo @Table(name = "app_user"). Podobnie uważaj na order.',
    78: 'Hibernate najpierw usuwa wiersz z kluczem obcym, czyli osobę, a potem paszport. Odwrotna kolejność naruszyłaby klucz. Każda encja to osobne polecenie, więc przy tysiącach wierszy trwa to długo.',
    79: 'Do klucza obcego wystarczy numer, a zastępca już go ma. find najpierw pobrałby cały wiersz. Nowy obiekt Member bez numeru Hibernate uznałby za niezapisanego czytelnika.',
    80: 'EAGER ciągnie dalej kolejne EAGER: osoba, paszport i wiza. W dużym modelu jedno find potrafi pobrać pół bazy. Dlatego lepiej ustawiać LAZY i pobierać świadomie.',
    81: 'EAGER to obietnica encji, że pole będzie wypełnione, więc Hibernate dotrzyma jej osobnym zapytaniem. Zacznij od LAZY w encji. Alternatywą jest pobranie rekordu zamiast encji.',
    82: 'Jeden samochód ma jeden dowód, a dowód opisuje jeden samochód. W pozostałych parach po jednej lub obu stronach jest wiele elementów. Zawsze sprawdź pytanie w obie strony.',
    83: 'Kosztem jest złączenie i drugi zapis, gdy profil jest potrzebny. Dlatego podział opłaca się przy danych dużych lub rzadko czytanych. Klucz obcy i transakcja nadal są konieczne.',
    84: 'Dlatego oba zapisy muszą być w tej samej transakcji. Osobne zostawiłyby konto bez profilu, a kod, który zawsze oczekuje profilu, zacząłby się psuć dopiero później.',
    85: 'Oboje mogą sprawdzić w tej samej chwili, że profilu nie ma, więc samo find nie wystarczy. Baza przyjmie pierwszy zapis, a drugi odrzuci. Złap wyjątek i pokaż istniejący profil.',
    86: 'Zastępca to osobny obiekt, a jego własne pola są puste. Bezpośredni odczyt pola nie uruchamia wczytania, robi to dopiero metoda. Dlatego używaj getName() i trzymaj pola prywatne.',
    87: 'Dodaj, że tylko zmiany po tej stronie trafiają do bazy, a mappedBy oznacza stronę do odczytu. „Właściciel” nie znaczy ważniejszy: karta jest właścicielem relacji, choć należy do czytelnika.',
    88: 'Podaj liczby: 100 osób to 101 zapytań. Podaj też rozwiązanie: LAZY i join fetch. Bardzo dobrze zabrzmi uwaga, że po stronie mappedBy samo LAZY nie pomoże.',
    89: 'Osobny numer przydaje się, gdy część może zmienić właściciela, bo klucza głównego nie wolno zmieniać. Dodaj zaletę @MapsId: znając numer konta, od razu znajdziesz profil.',
    90: 'Przykład: member.giveCard(null) kasuje kartę, a nie tylko jej klucz. CascadeType.REMOVE działa dopiero przy usuwaniu właściciela. Nie używaj tego dla części, które mogą przejść do kogoś innego.',
    91: 'Kod wołający nie musi pamiętać, gdzie jest klucz obcy, a obiekty w pamięci zgadzają się z bazą. Ustawienie samej strony mappedBy nic nie zapisze, a natywny SQL ominie sesję.',
    92: 'Jedyna droga zmiany prowadzi przez metodę, która pilnuje obu stron. Hibernate nadal widzi prywatne pole, bo czyta je bezpośrednio. Taką encję trudniej zepsuć, nawet nie znając jej budowy.',
    93: 'Zmiana samej strony mappedBy nie zapisuje klucza, a to najczęstsza przyczyna. Karta zapisała się dzięki kaskadzie, więc wygląda to na sukces. Dodaj metodę, która ustawia obie strony.',
    94: 'Baza dostanie NOT NULL i zgłosi błąd od razu, także gdy zapisuje inny program. Kaskada i orphanRemoval zajmują się zapisem i usuwaniem, a nie obowiązkiem. W starej tabeli dodaj regułę migracją.',
    95: 'Znika złączenie i drugi zapis, a @Embeddable zachowa porządek w kodzie. LAZY nic nie da, skoro dane i tak zawsze są potrzebne. Dwa find to dwa zapytania zamiast jednego.',
    96: 'Historia oznacza wiele kart, więc relacja jeden do jednego nie wystarczy, a orphanRemoval skasowałoby przeszłość. Jedną aktywną może pilnować indeks UNIQUE z warunkiem, np. w PostgreSQL.',
    97: 'To najszybszy sposób, by zobaczyć, kto jest właścicielem i czy baza naprawdę pilnuje reguły. Dwa klucze obce to znak zapomnianego mappedBy. Kolejność kolumn nie ma znaczenia.',
    98: 'owner to nazwa pola w klasie Card. owner_id to kolumna, card to pole po tej samej stronie, a @JoinColumn oznaczałoby stronę z kluczem. Zapamiętaj: „mapowane przez pole tamtej klasy”.',
    99: 'Hibernate musi zapytać, czy wiersz istnieje, więc i tak wczytuje drugą stronę. Pozostałe zdania mówią odwrotnie, niż jest naprawdę: domyślne jest EAGER, mappedBy nie tworzy kolumny, a bez kaskady jest wyjątek.',
    100: 'Gdy wiesz, gdzie jest klucz, rozumiesz też zapis, usuwanie i liczbę zapytań. Wspólny numer to tylko jedna z możliwości, a dzielić dane warto dopiero, gdy coś to daje.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: która strona zapisuje i ile pyta', t: 'Czytelnik ma kartę. Klucz obcy leży w tabeli `card`. Sprawdzamy dwie rzeczy: co trafi do bazy i ile zapytań wyśle lista.\n\n1. **Ustawiona tylko strona `mappedBy`.** Oba wiersze są, ale `owner_id` jest pusty.\n2. **Ta sama sesja tego nie pokaże.** W pamięci czytelnik nadal ma kartę. Dopiero nowa sesja mówi prawdę.\n3. **Ustawiona strona z kluczem.** Połączenie jest zapisane.\n4. **Lista czytelników.** Jedno zapytanie po listę i po jednym na każdego, bo Hibernate musi sprawdzić, czy karta istnieje. `LAZY` po tej stronie nic nie daje.\n5. **`left join fetch`.** Jedno zapytanie na wszystko.\n\nPrzy trzech osobach różnica jest mała. Przy tysiącu to tysiąc zapytań więcej.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Entity
class Member {
    @Id Integer id;
    @OneToOne(mappedBy = "owner", cascade = CascadeType.ALL, fetch = FetchType.LAZY) Card card;

    Member() { }
    Member(Integer id) { this.id = id; }
}

@Entity
class Card {
    @Id String number;
    @OneToOne(fetch = FetchType.LAZY) Member owner;

    Card() { }
    Card(String number) { this.number = number; }
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create")
            .setProperty("hibernate.generate_statistics", "true");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}

SessionFactory factory = factory(Member.class, Card.class);
factory.inTransaction(session -> {
    Member ala = new Member(1);
    ala.card = new Card("K1");                                  // tylko strona mappedBy
    session.persist(ala);
    session.flush();
    System.out.println("1. w tej sesji: " + session.find(Member.class, 1).card.number);
});
System.out.println("2. w nowej sesji: " + factory.fromSession(session -> session.find(Member.class, 1).card));

factory.inTransaction(session -> {
    session.find(Card.class, "K1").owner = session.find(Member.class, 1);      // strona z kluczem
    for (int i = 2; i <= 3; i++) {
        Member member = new Member(i);
        member.card = new Card("K" + i);
        member.card.owner = member;
        session.persist(member);
    }
});
System.out.println("3. po poprawce: " + factory.fromSession(session -> session.find(Member.class, 1).card.number));

var statistics = factory.getStatistics();
statistics.clear();
factory.inSession(session -> session.createSelectionQuery("from Member", Member.class).getResultList());
System.out.println("4. lista 3 osob, zapytan: " + statistics.getPrepareStatementCount());
statistics.clear();
factory.inSession(session -> session.createSelectionQuery("from Member m left join fetch m.card", Member.class).getResultList());
System.out.println("5. z join fetch, zapytan: " + statistics.getPrepareStatementCount());
factory.close();
// Wynik:
// 1. w tej sesji: K1
// 2. w nowej sesji: null
// 3. po poprawce: K1
// 4. lista 3 osob, zapytan: 4
// 5. z join fetch, zapytan: 1`,
    grafika: { plik: 'trzy-uklady', svg: ['tabele', { title: 'Jeden do jednego: gdzie jest klucz?', alt: 'Porównanie trzech układów tabel: klucz w osobnej kolumnie, wspólny numer przez MapsId i wszystko w jednej tabeli. Porównane są dodatkowa kolumna, zmiana właściciela, sposób szukania i przykłady.', note: 'Część, która nigdy nie zmieni właściciela, może mieć jego numer.', tables: [{ name: 'Trzy układy', cols: ['pytanie', 'osobny klucz', '@MapsId', 'jedna tabela'], rows: [['dodatkowa kolumna', 'owner_id', 'nie ma', 'nie ma'], ['zmiana właściciela', 'można', 'nie można', 'nie dotyczy'], ['szukanie części', 'po owner_id', 'po numerze całości', 'ten sam wiersz'], ['przykład', 'laptop', 'profil konta', 'adres osoby']], cell: { '1,1': 'ok', '1,2': 'no', '0,2': 'ok', '0,3': 'ok', '0,1': 'host', '2,2': 'ok', '2,3': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: biblioteka, karty i profile', t: 'Czytelnik ma kartę, którą można wymienić, oraz profil na całe życie. To dwie różne relacje jeden do jednego i dwa różne zapisy.\n\n1. **Karta ma własny numer i klucz `owner_id`.** Da się ją wymienić.\n2. **`giveCard`** ustawia obie strony. Stara karta traci właściciela, a `orphanRemoval` usuwa jej wiersz.\n3. **Wymiana wymaga `flush`.** Hibernate wysyła `INSERT` przed `DELETE`. Bez rozdzielenia nowa karta trafiłaby na `UNIQUE`, bo stara jeszcze stoi w tabeli.\n4. **Profil ma numer czytelnika** dzięki `@MapsId`. Nie ma osobnej kolumny, a drugi profil tej samej osoby nie powstanie.\n5. **Usunięcie czytelnika** zabiera kartę przez kaskadę. Profil usuwamy sami, bo czytelnik o nim nie wie. Inaczej baza by odmówiła.\n\nW konstruktorze profilu nie podajemy numeru. Hibernate bierze go z czytelnika.\n\nZwróć uwagę na `profile.member.name()`. Relacja jest leniwa, więc w polu `member` stoi **zastępca**. Wywołanie metody każe mu wczytać dane. Odczyt samego pola, `profile.member.name`, dałby `null`, bo zastępca ma własne, puste pola.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Entity
class Member {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Integer id;
    String name;
    @OneToOne(mappedBy = "owner", cascade = CascadeType.ALL, orphanRemoval = true) private Card card;

    Member() { }
    Member(String name) { this.name = name; }

    String name() { return name; }
    Card card() { return card; }
    void giveCard(Card next) {
        if (card != null) card.owner = null;
        card = next;
        if (next != null) next.owner = this;
    }
}

@Entity
class Card {
    @Id String number;
    @OneToOne(fetch = FetchType.LAZY) Member owner;

    Card() { }
    Card(String number) { this.number = number; }
}

@Entity
class Profile {
    @Id Integer id;
    @OneToOne(fetch = FetchType.LAZY) @MapsId Member member;
    String about;

    Profile() { }
    Profile(Member member, String about) { this.member = member; this.about = about; }
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}
static void show(SessionFactory factory, String title) {
    factory.inSession(session -> System.out.println(title + session.createSelectionQuery("select count(*) from Member", Long.class).getSingleResult()
            + " osob, karty " + session.createSelectionQuery("select number from Card order by number", String.class).getResultList()
            + ", profile " + session.createSelectionQuery("select id from Profile", Integer.class).getResultList()));
}

SessionFactory factory = factory(Member.class, Card.class, Profile.class);
factory.inTransaction(session -> {
    Member ala = new Member("Ala");
    ala.giveCard(new Card("K1"));
    session.persist(ala);                                       // karta idzie razem
    session.persist(new Profile(ala, "lubi kryminaly"));
});
show(factory, "start: ");

factory.inTransaction(session -> {
    Member ala = session.find(Member.class, 1);
    ala.giveCard(null);
    session.flush();                                            // najpierw DELETE starej karty
    ala.giveCard(new Card("K2"));
});
show(factory, "po wymianie: ");

factory.inSession(session -> {
    Profile profile = session.find(Profile.class, 1);           // numer czytelnika wystarcza
    System.out.println(profile.member.name() + " " + profile.about + ", karta " + profile.member.card().number);
});
factory.inTransaction(session -> {
    session.remove(session.find(Profile.class, 1));
    session.remove(session.find(Member.class, 1));
});
show(factory, "na koniec: ");
factory.close();
// Wynik:
// start: 1 osob, karty [K1], profile [1]
// po wymianie: 1 osob, karty [K2], profile [1]
// Ala lubi kryminaly, karta K2
// na koniec: 0 osob, karty [], profile []` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Oba wiersze są, a klucz obcy jest pusty.** Ustawiono tylko stronę `mappedBy`.\n- **Test przechodzi, a program nie działa.** Test czytał dane w tej samej sesji. Otwórz nową.\n- **„references an unsaved transient instance”.** Druga strona nie jest zapisana. Użyj `persist` albo kaskady.\n- **„mappedBy … which does not exist”.** Podano nazwę kolumny zamiast pola w Javie.\n- **Lista 100 osób wysyła 101 zapytań.** Dodaj `left join fetch`.\n- **Pole leniwego obiektu jest `null`, a w bazie jest wartość.** Czytasz pole zastępcy. Wywołaj metodę.\n- **Wymiana karty kończy się błędem `UNIQUE`.** Zabrakło `flush` między usunięciem a dodaniem.\n- **`StackOverflowError` w `toString` lub JSON.** Obie strony wypisują siebie nawzajem.\n- **Usunięcie karty skasowało człowieka.** Kaskada stoi po złej stronie.' },
];
