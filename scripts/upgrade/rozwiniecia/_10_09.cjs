// 10/09 Wiele do wielu w DAO: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Student chodzi na wiele kursów, a kurs ma wielu studentów. Dwie tabele tego nie pomieszczą, potrzebna jest trzecia. Nauczysz się ją zapisywać, czytać z obu stron i pilnować, żeby nikt nie zapisał się dwa razy.\n\nPo tej lekcji będziesz umieć:\n\n- zbudować tabelę pośrednią z właściwym kluczem,\n- znaleźć osoby z kilkoma kursami naraz i osoby bez żadnego,\n- zmienić listę powiązań bez gubienia dat i ocen,\n- odróżnić powtórny zapis od prawdziwego błędu.' },
    2: { t: 'Klucz obcy w tabeli studentów dałby tylko jeden kurs na osobę. Klucz obcy w tabeli kursów dałby jednego studenta na kurs. Dlatego powstaje tabela `zapisy`. Każdy jej wiersz to jedna para: ten student, ten kurs.\n\nZ jednej relacji „wiele do wielu” robią się dwie „jeden do wielu”: student ma wiele zapisów i kurs ma wiele zapisów. Wszystko, co wiesz z poprzedniej lekcji, działa więc dalej.' },
    3: { t: 'Na recepcji leży zeszyt. Każda linia to imię i zajęcia. Anna ma dwie linie, joga ma pięć. Wykreślenie linii nie usuwa ani Anny, ani jogi: kończy się tylko ten jeden zapis.\n\nZ tego samego zeszytu odczytasz obie rzeczy: na co chodzi Anna i kto chodzi na jogę. Zmienia się tylko kolumna, po której szukasz.' },
    4: { t: 'Środkowa tabela trzyma same numery. Imię i tytuł są zapisane raz, w swoich tabelach, więc zmiana tytułu kursu nie wymaga poprawiania zapisów. Strzałki kluczy obcych wychodzą zawsze ze środka na zewnątrz:' },
    5: { t: 'Kluczem głównym jest cała para, więc baza sama odrzuci drugi taki sam zapis. Numer studenta i numer kursu osobno mogą się powtarzać. Przy usuwaniu podaj oba numery, bo sam student skasowałby wszystkie jego zapisy. Wynik `executeUpdate()` równy 1 mówi, że zniknął dokładnie jeden:' },
    6: { t: 'Zacznij od tabeli pośredniej i dołącz tę stronę, którą chcesz pokazać. Drugiej tabeli nie potrzebujesz, bo jej numer masz już w `zapisy`. Klucz (student, kurs) przyspiesza pierwsze pytanie, a dla drugiego dodaj indeks zaczynający się od kursu:' },
    7: { t: 'Formularz przysyła nową listę kursów. Nie kasuj wszystkiego, bo razem z wierszami zginą daty i oceny. Porównaj dwa zbiory: to, co jest tylko w starym, usuń, a to, co jest tylko w nowym, dodaj. Wspólnej części nie ruszaj. Całość zrób w jednej transakcji:' },
    8: { t: 'Data zapisu albo ocena nie należy ani do studenta, ani do kursu. Należy do pary, więc trafia do tabeli `zapisy`. W Javie warto wtedy zrobić osobny rekord `Enrollment`.\n\nObie strony mogą być tą samą tabelą, np. znajomi: osoba i osoba. Dla klucza pary (1, 2) i (2, 1) są różne, więc przy wzajemnej znajomości zapisuj mniejszy numer pierwszy i dodaj `CHECK (a < b)`.' },
    9: { t: '- Użytkownik i role: `ADMIN`, `REDAKTOR`.\n- Artykuł i tagi, film i aktorzy, produkt i kategorie.\n- „Osoby, które to kupiły, wybrały też…”: tabela pośrednia połączona sama ze sobą.\n- Osoby bez żadnego kursu: `NOT EXISTS`, a nie `NOT IN`.\n- Hibernate: `@ManyToMany` z `@JoinTable`, a przy własnych kolumnach osobna encja.' },
    10: { t: '- Brak klucza na parze: dwa kliknięcia i student zapisany dwa razy.\n- Sprawdzenie „czy już jest” zamiast klucza: dwie prośby naraz je ominą.\n- Zapytanie o kursy w pętli po studentach, czyli N+1.\n- Lista numerów w kolumnie: `„10,20,30”`.\n- „Ma Javę i SQL” zapisane jako `kurs = 10 AND kurs = 20`: zawsze pusto.\n- `DISTINCT` dodany po to, żeby ukryć powtórzone pary.\n- `COUNT(*)` po `LEFT JOIN`: kurs bez uczestników dostaje 1 zamiast 0.\n- Limit miejsc sprawdzony przez `COUNT`, a zapis osobno: dwie osoby wejdą na ostatnie miejsce.' },
    11: { t: 'Podwójne kliknięcie zapisze Annę dwa razy, a kurs pokaże o jedną osobę za dużo. Bez kluczy obcych przejdzie też numer kursu, którego nie ma. Sprawdzenie w Javie działa tylko wtedy, gdy prośby przychodzą po kolei:' },
    12: { t: 'Zapisujesz od razu, bez pytania „czy już jest”. Powtórkę rozpoznajesz po kodzie 23505, a każdy inny błąd puszczasz dalej. Dzięki temu nieistniejący kurs nie udaje powtórnego zapisu. Uwaga na PostgreSQL: tam błąd przerywa całą transakcję, więc użyj `INSERT … ON CONFLICT DO NOTHING`:' },
    13: { t: '- Kurs ma jednego prowadzącego: zwykły klucz obcy, bez trzeciej tabeli.\n- Sama para: klucz złożony i dwie kolumny.\n- Para z datą, oceną, stanem: osobny rekord w Javie.\n- Student może powtarzać kurs: do klucza dodaj np. semestr.\n- Na zapis wskazują inne tabele: osobne `id` i `UNIQUE` na parze.\n- Nowa lista z formularza: zapisz tylko różnice, w transakcji.' },
    14: { t: 'Relacja „wiele do wielu” to trzecia tabela z parami numerów. Klucz główny na parze blokuje powtórki, a klucze obce numery, których nie ma. Usunięcie wiersza kończy powiązanie, a obie strony zostają. Przy zmianie listy dodawaj i usuwaj tylko różnice, w jednej transakcji.' },
  },
  o: {
    1: { D: 'Listą numerów kursów w kolumnie tekstowej studenta' },
    4: { A: 'Bez błędu, 0 zmienionych wierszy' },
    10: { D: '[Ewa, null]' },
    16: { C: 'Żaden, wystarczą dwa klucze obce' },
    17: { C: 'O zmianie kluczy obcych na zwykłe kolumny', D: 'O sprawdzaniu powtórek przez MAX(id)' },
    18: { C: 'exists zablokuje tabelę do końca transakcji', D: 'Druga prośba dostanie wyjątek o powtórce' },
    19: { D: '404, bo nie ma czego dodać' },
    20: { C: 'Do obu, żeby nie robić JOIN' },
    21: { C: 'Zapisać to jako jeden tekst „10;5;ok”' },
    22: { B: 'Dane studenta, bo nie ma już zapisów', C: 'Kursy, na które nikt już nie chodzi' },
    24: { C: 'Żaden, wystarczą klucze obce' },
    25: { D: 'Usunięcie pary (5, 10)' },
    26: { B: 'Tekst zajmuje więcej miejsca niż liczby', C: 'Kolumna tekstowa nie może mieć indeksu', D: 'Kolejność kursów zmieni się po UPDATE' },
    27: { B: '100: po dwa na każdego studenta', D: 'Tyle, ile jest kursów, po jednym na każdy' },
    29: { C: 'Dowolna, klucze sprawdzą się przy commit' },
    30: { C: 'Zostawi zapisy z numerem NULL', D: 'Usunie studenta i zostawi zapisy bez zmian' },
    32: { B: 'Gdy tabela ma tylko dwie kolumny', C: 'Gdy klucz główny jest złożony' },
    33: { C: 'Jedna, z kolumną numer_znajomego', D: 'Cztery: osoby, pary i po jednej na kierunek' },
    34: { C: 'Dodać UNIQUE osobno na a i na b', D: 'Zapisywać obie pary i liczyć je podwójnie' },
    36: { A: 'Baza odrzuci obie, bo limit jest bliski', B: 'Zapisze się jedna, druga dostanie wyjątek', C: 'Druga prośba poczeka, aż pierwsza skończy' },
    37: { C: 'FOR UPDATE nie działa na tabelach z kluczem złożonym', D: 'Blokada zapisów usunęłaby je po commit' },
    38: { C: 'Sprawdzić limit w przeglądarce przed wysłaniem', D: 'CHECK (COUNT(*) <= 20) na tabeli zapisy' },
    40: { B: 'Nic, numery wpiszemy po przecinku' },
    41: { A: 'tabela_laczaca', D: 'id_id' },
    42: { C: 'Klasa Student, z własnym połączeniem do bazy', D: 'Mapper kursu, bo zna jego numer' },
    43: { B: 'Nic, bo zmiana listy nie jest śledzona', D: 'DELETE kursu z tabeli kursów' },
    44: { A: 'Data dopisze się sama do tabeli pośredniej', B: 'Wystarczy pole data w klasie Student', C: 'Dodać datę do obu encji i @ManyToMany zostawić' },
    45: { D: 'Jednym JOIN bez dodatkowej tabeli' },
    46: { B: 'Czy kolumna imie ma indeks', C: 'Czy ORDER BY stoi przed DISTINCT', D: 'Czy LEFT JOIN nie zgubił wierszy' },
    47: { D: 'Powtórki dostaną NULL w jednej kolumnie' },
    48: { B: 'GROUP BY kurs LIMIT 100', C: 'GROUP BY kurs ORDER BY COUNT(*) DESC' },
    50: { C: 'Artykuły z jakimkolwiek innym tagiem', D: 'Błąd: powtórzona wartość w IN' },
    51: { A: 'String „ADMIN,REDAKTOR” i contains', D: 'List<String> z nazwami ról' },
    52: { B: 'Zapisać tylko pierwszą rolę z listy', C: 'Ukryć pole w formularzu i zapisać resztę' },
    53: { C: 'DELETE działa dopiero po restarcie bazy', D: 'Kaskada przywróciła usunięty wiersz' },
    54: { B: 'W mapperze ról, przy odczycie', C: 'W kluczu złożonym tabeli ról' },
    55: { B: 'Zmieniać wielkość liter przy każdym SELECT', D: 'Dodać do klucza numer artykułu' },
    56: { A: 'Usunąć tag js, powiązania przejdą same', C: 'Nic, bo artykuły wskazują na nazwę tagu' },
    57: { C: 'Od kursów z tą samą datą rozpoczęcia', D: 'Od LEFT JOIN kursów bez zapisów' },
    58: { B: 'Kurs bez uczestników', C: 'Kurs z najniższym numerem' },
    60: { A: 'SUM zaokrągla ceny w górę', C: 'SUM liczy też produkty bez kategorii' },
    61: { C: 'Kolumna kurs dostała pustą wartość', D: 'Druga transakcja zablokowała wiersz' },
    62: { B: 'INSERT … WHERE NOT DUPLICATE', D: 'UPDATE zapisy SET kurs = kurs' },
    63: { B: 'Transakcja sama się zatwierdzi przed błędem' },
    64: { B: 'insertStudent, updateCourseTitle', C: 'findStudentByEmail, renameCourse' },
    65: { A: 'Że student zniknął z tabeli studentów', D: 'Że kurs ma teraz pusty tytuł' },
    66: { C: 'Dwie osoby, każda z jednym innym kursem', D: 'Dwie osoby z oboma kursami' },
    67: { B: 'POST /studenci/1 z całą listą kursów w treści', D: 'PATCH /kursy/10 z imieniem studenta' },
    68: { A: '500, bo DELETE usunęło 0 wierszy', B: '201, bo stan jest już ustalony' },
    69: { A: 'Nic, bo klucz na parze ją zablokuje', C: 'Będą dwa polubienia tej samej osoby', D: 'Druga prośba dostanie błąd 23505' },
    70: { C: 'Licznik trzymany w sesji użytkownika', D: 'COUNT w osobnym zapytaniu dla każdego użytkownika' },
    72: { C: '(aktor, film), jak przy zapisach' },
    73: { C: 'Klucz główny obejmie też imię', D: 'Żaden, baza zmieni imię w obu miejscach' },
    74: { B: 'Długość imion i to, czy studentów nie jest za dużo', C: 'Czy kolumny są w tej samej kolejności co w SELECT', D: 'Czy klucze obce nie blokują odczytu' },
    76: { B: 'Żeby dało się zapisać parę przez setObject', C: 'Żeby para dostała własny numer' },
    77: { C: 'Nigdy, bo rekord nie może mieć listy', D: 'Tak, ale jako Set z numerami wszystkich kursów' },
    78: { C: 'Bo rollback nie działa po usunięciu', D: 'Bo Set nie zna kolejności zaznaczeń' },
    79: { A: 'Listy się połączą, bo role są zbiorem', B: 'Druga dostanie wyjątek o powtórce' },
    80: { A: 'Osobnego id dla pary', B: 'Drugiej roli o nazwie „Sport”', C: 'Klucza obcego do tabeli artykułów' },
    81: { C: 'Studenci dostaną numery z zerem na początku', D: 'PRIMARY KEY na parze przestanie działać' },
    82: { D: 'Że każdy numer występuje tylko raz' },
    83: { D: 'CHECK (COUNT(kurs) >= 1)' },
    84: { B: 'Usunąć zapisy, a kurs zostawić', C: 'Zmienić numer kursu na ujemny' },
    85: { D: 'Dodać AND z.student IS NOT NULL' },
    86: { C: 'kursy JOIN zapisy ON kurs WHERE student = ?', D: 'Osobne pytanie dla każdego kursu' },
    87: { A: 'Baza nie odpowiedziała na czas', B: 'Nie ma takiego kursu', D: 'Zapis czeka na zatwierdzenie' },
    88: { B: 'int od 0 do 3', C: 'String z komunikatem dla użytkownika' },
    89: { A: 'Tylko COUNT zapisów przed wpisaniem', D: 'Kaskada z kursu na listę oczekujących' },
    90: { B: 'Uruchamiać je w kilku wątkach naraz', C: 'Dodać DISTINCT, żeby było mniej wierszy', D: 'Usunąć klucze obce, bo spowalniają JOIN' },
    91: { A: 'Żadnej, wystarczą klucze obce', D: 'Trzy, po jednej na tabelę' },
    92: { C: 'Tak, w tabeli praw brakuje UNIQUE' },
    93: { C: 'Usunąć wszystkie zapisy przed importem', D: 'Zdjąć klucz na czas importu' },
    94: { D: 'Każdy, jeśli imion nie ma w adresie strony' },
    95: { A: 'Podwójny zapis na oba kursy', B: 'Zgubiony zapis pierwszej transakcji' },
    96: { C: 'Jej klucze obce muszą być unikalne osobno' },
    97: { C: 'Pętla po kursach z zapytaniem exists', D: 'findStudents(id).size()' },
    99: { D: 'Osobne id i dwie kolumny liczbowe' },
  },
  w: {
    1: 'Kolumna w studentach pomieści jeden kurs, a kolumna w kursach jednego studenta. W trzeciej tabeli każde powiązanie ma własny wiersz, więc może ich być dowolnie wiele. Lista w tekście odbiera kluczom obcym całą kontrolę.',
    2: 'W zapisach Anna (1) ma wiersze z kursami 10 i 20, a JOIN zamienia te numery na tytuły. Git ma numer 30, a takiego wiersza dla niej nie ma. Zwykły JOIN pokazuje tylko istniejące powiązania.',
    3: 'Kurs 10 ma w zapisach dwa wiersze: studenta 1 i 2. Ta sama tabela odpowiada na oba pytania, zmienia się tylko kolumna w WHERE i dołączona strona. Ewa nie ma zapisów, więc jej nie widać.',
    4: 'Para (1, 10) już jest w tabeli, a klucz główny nie przyjmuje powtórek, więc baza oddaje 23505. Kod 23506 w H2 znaczy co innego: nie ma takiego studenta albo kursu.',
    5: 'Powtórzyć nie może się cała para, a (1, 30) jest nowa. Sam numer studenta może stać w wielu wierszach, bo właśnie o to chodzi w tej relacji. Anna ma więc teraz trzy kursy.',
    6: 'WHERE sprawdza każdy wiersz osobno, a w jednym wierszu stoi jeden kurs. Nie może on być naraz 10 i 20. Baza nie zgłasza błędu, więc pusty wynik łatwo wziąć za „nikt taki nie istnieje”.',
    7: 'IN znaczy „ten albo ten”, więc pasuje też Olek, który ma samą Javę. Anna pasuje dwoma wierszami, dlatego jest dwa razy. DISTINCT usunąłby powtórkę, ale Olek nadal by został.',
    8: 'GROUP BY zbiera wiersze każdej osoby, a HAVING zostawia grupy z dwoma pasującymi. Anna ma dwa, Olek jeden. Klucz na parze gwarantuje, że to dwa różne kursy, a nie jeden wpisany podwójnie.',
    9: 'NOT EXISTS jest prawdą, gdy podzapytanie nic nie znajdzie, a dla Ewy nie ma w zapisach żadnego wiersza. Anna i Olek mają po co najmniej jednym, więc odpadają. Puste kolumny tu nie przeszkadzają.',
    10: 'Dla Ewy baza pyta: 3 różne od 1, od 2 i od NULL? Na ostatnie nie zna odpowiedzi, więc całość nie jest prawdą i nikt nie wraca. Wybieraj NOT EXISTS, a kolumnom dodaj NOT NULL.',
    11: 'LEFT JOIN zostawił Git z pustą kolumną studenta, a COUNT(z.student) pomija NULL, więc wyszło 0. COUNT(*) policzyłby ten pusty wiersz i dał 1. Zwykły JOIN zgubiłby Git całkiem.',
    12: 'DELETE dotyczył tylko tabeli pośredniej, więc zniknęło jedno powiązanie. Java i Anna są w swoich tabelach i nic o tym nie wiedzą. To jak wykreślenie jednej linii z zeszytu na recepcji.',
    13: 'Warunek na samego studenta pasuje do obu jego wierszy, więc znikają zapisy na Javę i SQL. Zawsze podawaj obie części pary i sprawdzaj, czy executeUpdate() oddało 1. Przy innej liczbie zrób rollback.',
    14: 'removeAll() usuwa ze zbioru to, co jest w drugim. Ze starego zostaje Java, z nowego Git. SQL jest w obu, więc nikt go nie rusza i jego ocena przetrwa. Zwróć uwagę, że każdy zbiór to osobna kopia.',
    15: 'Łączymy tabelę samą ze sobą po kursie: a to wiersze pierwszej osoby, b drugiej. Para powstaje tylko wtedy, gdy obie mają ten sam kurs, a wspólny jest tylko 10. W Javie to samo robi retainAll().',
    16: 'Sam student pozwoliłby na jeden kurs na osobę, a sam kurs na jednego uczestnika. Para pozwala na wiele z obu stron, ale nie na powtórki. Klucze obce pilnują istnienia numerów, a nie ich powtórzeń.',
    17: 'Nowe id jest zawsze inne, więc dwa takie same zapisy przeszłyby bez błędu. Regułę o parze trzeba dopisać osobno. Samo id przydaje się, gdy na zapis wskazują inne tabele, np. płatności.',
    18: 'Między sprawdzeniem a zapisem jest przerwa i druga prośba może się w niej zmieścić. Zwykły SELECT nikogo nie zatrzymuje. Reguła w bazie działa dla wszystkich naraz, także dla innych programów.',
    19: 'Użytkownik chciał być zapisany i jest, więc to nie awaria. DAO rozpoznaje kod 23505 i oddaje false, a strona pokazuje spokojny tekst. Ślad stosu nic mu nie powie, a zdradzi nazwy tabel.',
    20: 'Anna zapisała się na każdy kurs kiedy indziej, więc data opisuje powiązanie, a nie osobę. W tabeli studentów zmieściłaby się tylko jedna. Pytaj: „czyja to cecha?”. Tu odpowiedź brzmi: pary.',
    21: 'Powiązanie stało się osobną rzeczą z własną nazwą i danymi. Rekord trzyma je razem, a trzy osobne listy łatwo by się rozjechały. W Hibernate też robi się wtedy osobną encję.',
    22: 'Nowy wiersz SQL nie zna starej oceny ani daty, więc kurs, który miał zostać, wraca pusty. Na liście wygląda to dobrze, dlatego strata wychodzi po tygodniach. Zapisuj tylko różnice.',
    23: 'Bez transakcji DELETE zatwierdza się od razu, więc błąd przy INSERT zostawia pustą listę. Inni mogliby też przez chwilę zobaczyć studenta bez kursów. W transakcji rollback przywraca stare zapisy.',
    24: 'Klucz mówi, co ma być niepowtarzalne. Tu: jeden zapis na kurs w danym semestrze, więc semestr musi do niego wejść. Para (student, kurs) zablokowałaby drugie podejście, a brak klucza wpuściłby powtórki.',
    25: 'Indeks złożony jest ułożony najpierw po studencie, jak książka telefoniczna po nazwisku. Pytanie o sam kurs nie ma od czego zacząć. Dodaj indeks na (kurs, student).',
    26: 'Dla bazy to zwykły tekst, więc nic nie zatrzyma numeru 999. Szukanie kursu 1 przez LIKE trafi też na 10 i 21. Usunięcie jednego numeru wymaga przepisania całego tekstu.',
    27: 'Pierwsze zapytanie daje 50 studentów, drugie pary z tytułami dla ich numerów, a mapa je łączy. To ten sam sposób co przy pozycjach zamówień. Pętla dałaby 51 podróży do bazy.',
    28: 'Każde powiązanie to jeden wiersz, więc 200 razy 5 daje 1000. Ta tabela bywa największa ze wszystkich, dlatego to ona najbardziej potrzebuje indeksów. Same wiersze są za to krótkie.',
    29: 'Powiązanie wskazuje na obie strony, a klucze obce sprawdzają je od razu, przy INSERT. Obie muszą więc już istnieć. Całość zamknij w transakcji, żeby po błędzie nie został student bez zapisu.',
    30: 'Zapisy wskazują na studenta, więc baza odmawia jego usunięcia, w H2 kodem 23503. Najpierw usuń zapisy albo ustaw ON DELETE CASCADE na tabeli pośredniej. Kursów to w ogóle nie dotyka.',
    31: 'Kaskada idzie od kursu do zapisów, bo to one na niego wskazują, i tam się kończy. Studenci nie zależą od zapisów, więc zostają. W naszej próbie zniknął kurs i dwa zapisy, a osób nadal było trzy.',
    32: 'Kaskada usuwa po cichu, bez pytania, więc jedno kliknięcie skasuje oceny z kilku lat. Wtedy lepiej zabronić usuwania albo oznaczyć kurs jako zakończony. Dla tagów czy kategorii jest wygodna.',
    33: 'Obie kolumny pary wskazują na tę samą tabelę osób, więc wystarczy ją mieć raz. Jedna kolumna numer_znajomego pomieściłaby tylko jedną znajomość. Każda osoba może teraz być w wielu parach.',
    34: 'Dla klucza (1, 2) i (2, 1) to różne pary, więc sam ich nie powstrzyma. Stała kolejność daje jeden możliwy zapis, a CHECK zablokuje też znajomość z samym sobą. Szukając znajomych, sprawdź obie kolumny.',
    35: 'Tu relacja ma kierunek, więc (Anna, Olek) i (Olek, Anna) znaczą co innego. CHECK (a < b) zabroniłby połowy obserwacji. Nazwij kolumny obserwujacy i obserwowany, wtedy nikt ich nie pomyli.',
    36: 'COUNT i INSERT to dwa kroki, a między nimi obie prośby widzą wolne miejsce. Klucz na parze nie pomoże, bo to dwie różne osoby. Zablokuj wiersz kursu przez SELECT … FOR UPDATE i dopiero licz.',
    37: 'FOR UPDATE blokuje istniejące wiersze, a problemem jest ten, który dopiero powstanie. Wspólny wiersz kursu ustawia chętnych w kolejkę. Inni zapisują się na inne kursy bez czekania.',
    38: 'Sprawdzenie i zmiana dzieją się w jednym poleceniu, więc nikt nie wejdzie pomiędzy. W naszej próbie z jednym miejscem pierwsza osoba dała 1, druga 0. Przy wypisaniu oddaj miejsce w tej samej transakcji.',
    39: 'Prowadzący jest jeden, więc wystarczy klucz obcy w tabeli kursów. Pozostałe mają wiele z obu stron: film ma wielu aktorów, a aktor wiele filmów. Pytaj zawsze w obie strony.',
    40: 'Jedna kolumna przestaje wystarczać, a prowadzacy2 i prowadzacy3 wrócą z tym samym kłopotem przy czwartym. Zmiana dotyka też kodu i stron, więc pytaj wcześniej: „czy na pewno zawsze jeden?”.',
    41: 'Jeśli powiązanie ma własną nazwę w rozmowie, użyj jej: zapis, członkostwo, rezerwacja. Od razu wiadomo też, że może mieć datę. Gdy takiej nazwy nie ma, student_kurs też jest dobre.',
    42: 'Tabela pośrednia ma swoje operacje, a zapis nie należy bardziej do studenta niż do kursu. Dwie kopie szybko zaczną działać inaczej, np. jedna pominie sprawdzenie miejsc.',
    43: 'Zwykła lista nie ma klucza elementu, więc Hibernate usuwa wszystkie powiązania i zapisuje pozostałe od nowa. Dla Set usuwa tylko ten jeden wiersz. Dlatego przy tej relacji zaleca się Set.',
    44: '@ManyToMany widzi w tabeli pośredniej tylko dwa klucze i o innych kolumnach nic nie wie. Własne dane wymagają osobnej klasy. Data w Student byłaby jedna na wszystkie kursy.',
    45: 'Klucze obce pilnują, że obie strony istnieją, a klucz na parze, że powiązanie jest jedno. Dodaj przykład danych, które należą do pary: data zapisu albo ocena. To pokazuje, że rozumiesz, po co ta tabela.',
    46: 'Jeśli pary się powtarzają, DISTINCT tylko ukryje zepsute dane, a COUNT i SUM dalej będą złe. Napraw dane i dodaj klucz. Gdy powtórki wynikają z samego JOIN, DISTINCT bywa w porządku.',
    47: 'Baza sprawdza też istniejące wiersze, więc dostaniesz 23505 i klucz nie powstanie. Powtórki znajdziesz przez GROUP BY student, kurs HAVING COUNT(*) > 1. Zanim coś usuniesz, sprawdź, który wiersz zostawić.',
    48: 'WHERE działa przed grupowaniem, więc nie zna jeszcze liczby osób i H2 odrzuca w nim COUNT(*). HAVING sprawdza gotowe grupy. LIMIT 100 ograniczyłby liczbę kursów, a nie osób.',
    49: 'Najpierw WHERE tag IN (?, ?, ?) zostawia pasujące wiersze, a HAVING sprawdza, czy są wszystkie trzy. Liczbę 3 weź z rozmiaru listy. DISTINCT chroni przed powtórzonym powiązaniem.',
    50: 'IN z dwiema takimi samymi wartościami pasuje do jednego wiersza artykułu, więc liczba 2 nigdy nie wyjdzie. Zamień listę na Set, zanim zbudujesz zapytanie i weźmiesz z niej rozmiar.',
    51: 'Zbiór nie ma powtórek, a pytanie to zwykle contains(Role.ADMIN). Szukanie w tekście pomyli ADMIN z ADMINISTRATOR, a literówkę w nazwie roli kompilator wyłapie tylko przy enum.',
    52: 'Treść prośby można napisać ręcznie, więc ukryte pole nikogo nie zatrzyma. Serwer musi sam sprawdzić, kim jest wysyłający i czy może nadawać role. To jeden z częstych sposobów na przejęcie praw.',
    53: 'Baza jest już poprawna, ale program pamięta role z chwili logowania. Token działa tak do końca swojej ważności. Po odebraniu praw unieważnij sesję albo sprawdzaj role przy ważnych operacjach.',
    54: 'Dwóch administratorów mogłoby odebrać role sobie nawzajem w tej samej chwili, a każdy widziałby drugiego jako pozostałego. Dlatego sprawdzenie i usunięcie muszą być razem, pod blokadą. Ukryty przycisk nie chroni.',
    55: 'Dla bazy to dwa różne teksty, więc artykuły dzielą się na dwie grupy. Zamiana na małe litery przed zapisem i UNIQUE dają jeden tag. Ładną postać do pokazania można trzymać w osobnej kolumnie.',
    56: 'Artykuł z oboma tagami dostałby po UPDATE dwie takie same pary i baza zgłosiłaby 23505. Najpierw usuń powiązania js tam, gdzie javascript już jest, resztę przenieś, a na końcu usuń tag.',
    57: 'Pierwsza kopia tabeli ma kurs Java, druga inne kursy tych samych osób, bo łączysz je po studencie. Potem GROUP BY i COUNT ułożą je według popularności. Osób spoza Javy w ogóle nie bierzesz pod uwagę.',
    58: 'Każdy, kto wybrał Javę, wybrał też Javę, więc ma ona najwyższy możliwy wynik. W naszej próbie wyszło: Java 2, SQL 1. Warunek b.kurs <> a.kurs ją usuwa. Polecanie tego, co klient już ma, wygląda słabo.',
    59: 'JOIN daje wiersz na każdą parę produkt i kategoria, a takich par są trzy. Złóż wiersze mapą, gdy chcesz pokazać kategorie. Do samego filtrowania użyj EXISTS, które nie powtarza produktu.',
    60: 'Produkt ma po JOIN tyle wierszy, ile kategorii, i za każdym razem dodaje swoją cenę. Sumuj bez łączenia z kategoriami. W raporcie na kategorię to w porządku, ale tych sum nie wolno potem dodać do siebie.',
    61: 'To złamany klucz obcy: numer studenta albo kursu nie istnieje. Nie wrzucaj tego do jednego worka z powtórką, bo użytkownik zobaczyłby „już jesteś zapisany”. Powinien dostać „nie ma takiego kursu”.',
    62: 'Baza sama pomija powtórkę, a liczba zmienionych wierszy, 1 lub 0, powie, czy dodano. W MySQL podobnie działa INSERT IGNORE, ale ukrywa też inne błędy. H2 w zwykłym trybie tego zapisu nie zna.',
    63: 'Po błędzie PostgreSQL przerywa całą transakcję i odrzuca kolejne polecenia. Użyj ON CONFLICT albo savepointu. H2 tak nie robi: w naszej próbie następny SELECT zadziałał, więc test na H2 tego nie pokaże.',
    64: 'DAO tabeli pośredniej dodaje, usuwa i czyta powiązania. Zmiana tytułu kursu czy szukanie studenta po adresie dotyczy jednej ze stron, więc należy do CourseDao albo StudentDao.',
    65: 'Zapomniany drugi warunek w WHERE skasuje wszystkie zapisy studenta, a sprawdzenie „zniknął ten jeden” i tak przejdzie. Przygotuj osobę z dwoma kursami i kurs z dwiema osobami.',
    66: 'Osoba z jednym kursem wykryje IN bez HAVING, a osoba z trzema zły warunek liczby. Osoba bez żadnego sprawdzi puste miejsca. Sami pasujący nie odróżnią dobrego zapytania od takiego bez warunku.',
    67: 'Adres opisuje parę, a PUT powtórzony dwa razy daje ten sam stan, więc zerwane połączenie nie szkodzi. GET nie może niczego zmieniać, bo wywoła go choćby podgląd linku.',
    68: 'Stan jest taki, jak chciał klient: zapisu nie ma. 204 mówi „gotowe”, 404 „nie było czego usuwać” i obie odpowiedzi są spotykane. Ważne, by zespół wybrał jedną zasadę i ją opisał.',
    69: 'Przełącznik odwraca stan, więc powtórzona prośba cofa pierwszą, a użytkownik widzi, że nic się nie stało. Klucz tu nie pomoże, bo druga prośba usuwa wiersz. Osobne „polub” i „cofnij” można bezpiecznie powtarzać.',
    70: 'COUNT po indeksie jest szybki i zawsze zgodny z tabelą. Licznik to druga kopia tej samej informacji, więc trzeba go zmieniać w tej samej transakcji co polubienie, inaczej się rozjedzie.',
    71: 'Ten sam tag może być pierwszy w jednym artykule, a trzeci w innym, więc kolejność należy do pary. W tabeli tagów byłaby jedna dla wszystkich. Bez ORDER BY po tej kolumnie baza niczego nie obiecuje.',
    72: 'Para aktor i film nie wystarczy, bo Anna może zagrać obie bliźniaczki i druga rola zostałaby odrzucona. Rola rozróżnia te wiersze. Klucz zawsze odpowiada na pytanie, co ma się nie powtórzyć.',
    73: 'Imię jest teraz w dwóch miejscach, a zmiana w studentach nie poprawi zapisów. Powtarzaj dane tylko świadomie, np. imię na świadectwie z dnia wydania, bo ono ma zostać stare.',
    74: 'Trzy połączenia po indeksach to zwykle milisekundy, a skan dużej tabeli pośredniej to już sekundy. Plan pokaże, która tabela jest czytana w całości. Najczęściej brakuje indeksu na drugiej kolumnie pary.',
    75: 'Wiersze jadą paczkami i zatwierdzają się raz, więc jest mniej podróży i jeden commit. exists przed każdym podwoiłby liczbę zapytań, a powtórek i tak pilnuje klucz.',
    76: 'Zbiór szuka przez hashCode i equals, a rekord porównuje pola, więc nowa para (1, 10) pasuje do zapisanej. Zwykła klasa bez tych metod porównuje adresy i w naszej próbie contains oddało false.',
    77: 'Popularny kurs miałby w sobie tysiące osób, a każda z nich swoje kursy, więc jeden odczyt pociągnąłby pół bazy. findCourses(id) pobiera dokładnie to, czego potrzebuje strona.',
    78: 'Jedno przypadkowe kliknięcie odznacza kurs, a z zapisem znika ocena. Masz już oba zbiory, więc komunikat „usuniesz Javę” nic nie kosztuje. Baza sama o nic nie pyta przed DELETE.',
    79: 'Druga lista powstała, zanim pierwsza osoba zapisała swoją, więc nie zna jej zmian i je usuwa. Pomoże wersja przy użytkowniku. Osobne „dodaj rolę” i „usuń rolę” też zmniejszają ten kłopot.',
    80: 'Powiązanie łączy tu trzy rzeczy: osobę, rolę i dział, więc wszystkie trzy wchodzą do klucza. Rola „redaktor Sportu” dla każdego działu osobno szybko rozmnożyłaby listę ról.',
    81: 'Baza musi zamieniać typ przy każdym porównaniu, więc może nie użyć indeksu. PostgreSQL odmówi założenia takiego klucza obcego, a H2 w naszej próbie go przyjęło. Typy po obu stronach powinny być takie same.',
    82: 'Pół powiązania nic nie znaczy, a klucz obcy przepuszcza NULL. Klucz główny na parze sam wymaga NOT NULL. Przy osobnym id trzeba to dopisać samemu, bo inaczej pojawią się puste zapisy.',
    83: 'Klucze sprawdzają wiersze, które są, a nie brak wiersza, więc nie wymuszą „co najmniej jeden”. Usługa zapisuje studenta razem z pierwszym kursem i nie pozwala usunąć ostatniego.',
    84: 'Oceny zostają, a nowych zapisów nie będzie. Usunięcie kursu zabrałoby historię albo zostałoby odrzucone przez klucz obcy. Regułę „nie na odwołany” sprawdza usługa przy każdym zapisie.',
    85: 'WHERE działa po złączeniu i odrzuca wiersze z NULL, więc zostają tylko zapisani. W ON warunek mówi jedynie, co dołączyć, a studenci zostają wszyscy. Brak kursu widać wtedy jako NULL.',
    86: 'LEFT JOIN daje każdy kurs dokładnie raz, bo para z Olkiem jest najwyżej jedna. z.student IS NOT NULL mówi, czy zapis jest. Warunek na studenta musi stać w ON, inaczej znikną kursy niezaznaczone.',
    87: 'Metoda łapie tylko kod 23505, czyli powtórkę, i oddaje false. Awaria i nieistniejący kurs nadal są wyjątkami. Opisz to w umowie metody, a gdy odpowiedzi jest więcej, użyj enum.',
    88: 'Każda odpowiedź ma nazwę, a switch na enum pokaże do niej osobny komunikat i kompilator pomoże niczego nie pominąć. Liczba 2 nic nie mówi, a boolean zmieści tylko dwie możliwości.',
    89: 'Kolejność musi być zapisana w danych, jako czas lub numer, bo tabela sama jej nie pamięta. Wypis i wpis w jednej transakcji sprawiają, że wolnego miejsca nie zajmie ktoś spoza kolejki.',
    90: 'Polecenia nie muszą być świeże co do sekundy, więc wynik z nocy wystarczy, a strona czyta gotową, małą tabelę. Więcej wątków tylko dołoży bazie pracy, a DISTINCT dodatkowe sortowanie.',
    91: 'Użytkownik może mieć wiele ról, a rola wielu użytkowników. Tak samo jest z rolą i prawem. To dwie relacje jedna za drugą. Prawa zmieniasz dzięki temu w roli, a nie u każdej osoby.',
    92: 'Dwie role mogą dawać to samo prawo, a JOIN pokazuje każdą drogę osobno. Dane są poprawne, więc tu DISTINCT albo Set jest w porządku. Porównaj to z powtórzoną parą, którą trzeba naprawić.',
    93: 'Taki import można bezpiecznie puścić drugi raz, np. po zerwanym połączeniu. Liczba pominiętych od razu pokaże, czy plik nie jest stary. Numery, których nie ma w bazie, zapisz do raportu.',
    94: 'Lista uczestników to dane osobowe, więc numer kursu w adresie nie może wystarczyć. Zalogowany też nie musi mieć prawa ich widzieć. Sprawdzaj to w usłudze i oddawaj tylko potrzebne pola.',
    95: 'Każda trzyma to, na co czeka druga, więc żadna nie ruszy. Baza to wykrywa i przerywa jedną: w naszej próbie z H2 dostała kod 40001. Blokuj kursy zawsze w tej samej kolejności, np. rosnąco po numerze.',
    96: 'Dla bazy to tabela jak każda inna: ma klucz, indeksy i może mieć datę, ocenę czy stan. Wyróżnia ją tylko to, że łączy dwie inne. Numer studenta osobno musi się w niej powtarzać.',
    97: 'Potrzebna jest jedna liczba, więc tytuły i JOIN są zbędne. COUNT(*) z warunkiem na studenta odczyta ją z samego indeksu. Przy limicie pamiętaj, że między liczeniem a zapisem ktoś może się wcisnąć.',
    98: 'Bez warunku baza łączy każdy wiersz z każdym: 3 studentów i 3 kursy dają 9 wierszy. Zapytanie jest poprawne, więc błędu nie ma. O tym, kto naprawdę chodzi na kurs, wie tylko tabela zapisy.',
    99: 'Baza sprawdzi wtedy, że obie strony istnieją i że para się nie powtarza, bez względu na to, który program zapisuje. Samo id nie zatrzyma ani powtórki, ani numeru, którego nie ma.',
    100: 'Dodajesz i usuwasz wiersze pośrednie, a studenci i kursy zostają na swoim miejscu. Klucz działa także przy dwóch prośbach naraz, czego if w Javie nie potrafi. Kasowanie całej listy gubi daty i oceny.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: pytania, które zwodzą', t: 'Anna chodzi na Javę i SQL, Olek tylko na Javę, Ewa na nic. Na jogę nie zapisał się nikt. Każde pytanie zadajemy najpierw źle, potem dobrze.\n\n1. **Kto ma Javę i SQL?** `kurs = 10 AND kurs = 20` zawsze daje pustą listę, bo jeden wiersz ma tylko jeden kurs. Trzeba zebrać wiersze osoby w grupę i policzyć, czy są oba.\n2. **Ilu uczestników ma joga?** `COUNT(*)` po `LEFT JOIN` liczy wiersze, a joga ma jeden pusty. `COUNT(z.student)` pomija puste i daje zero.\n3. **Kto nie ma żadnego kursu?** W luźnej tabeli jest wiersz bez studenta. `NOT IN` z pustą wartością na liście nie znajduje nikogo. `NOT EXISTS` działa.\n4. **Dwa kliknięcia.** Bez klucza Anna jest zapisana dwa razy. Z kluczem na parze drugi zapis kończy się kodem 23505. Nieistniejący kurs to inny kod: w H2 23506, a w PostgreSQL 23503.\n\nTrzy pierwsze pomyłki nie dają żadnego błędu. Wynik po prostu jest zły.', k: String.raw`import java.sql.*;

static String lista(Statement s, String sql) throws SQLException {
    try (ResultSet r = s.executeQuery(sql)) {
        List<String> wynik = new ArrayList<>();
        while (r.next()) wynik.add(r.getString(1));
        return wynik.toString();
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:zapisy"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE studenci (id INT PRIMARY KEY, imie VARCHAR(20))");
    s.execute("CREATE TABLE kursy (id INT PRIMARY KEY, tytul VARCHAR(20))");
    s.execute("CREATE TABLE zapisy (student INT NOT NULL REFERENCES studenci, kurs INT NOT NULL REFERENCES kursy, PRIMARY KEY (student, kurs))");
    s.execute("CREATE TABLE luzne (student INT, kurs INT)");           // bez kluczy
    s.execute("INSERT INTO studenci VALUES (1, 'Anna'), (2, 'Olek'), (3, 'Ewa')");
    s.execute("INSERT INTO kursy VALUES (10, 'Java'), (20, 'SQL'), (30, 'Joga')");
    s.execute("INSERT INTO zapisy VALUES (1, 10), (1, 20), (2, 10)");
    s.execute("INSERT INTO luzne VALUES (1, 10), (1, 20), (2, 10), (NULL, 30)");

    String oba = "SELECT s.imie FROM studenci s JOIN zapisy z ON z.student = s.id ";
    System.out.println("AND:    " + lista(s, oba + "WHERE z.kurs = 10 AND z.kurs = 20"));
    System.out.println("grupa:  " + lista(s, oba + "WHERE z.kurs IN (10, 20) GROUP BY s.id, s.imie HAVING COUNT(*) = 2"));

    String ilu = " AS ile FROM kursy k LEFT JOIN zapisy z ON z.kurs = k.id WHERE k.tytul = 'Joga'";
    System.out.println("joga: COUNT(*) " + lista(s, "SELECT COUNT(*)" + ilu) + ", COUNT(student) " + lista(s, "SELECT COUNT(z.student)" + ilu));

    System.out.println("NOT IN:     " + lista(s, "SELECT imie FROM studenci WHERE id NOT IN (SELECT student FROM luzne)"));
    System.out.println("NOT EXISTS: " + lista(s, "SELECT imie FROM studenci s WHERE NOT EXISTS (SELECT 1 FROM luzne l WHERE l.student = s.id)"));

    s.execute("INSERT INTO luzne VALUES (1, 10)");
    System.out.println("bez klucza: Anna na Javie " + lista(s, "SELECT COUNT(*) FROM luzne WHERE student = 1 AND kurs = 10") + " razy");
    try {
        s.execute("INSERT INTO zapisy VALUES (1, 10)");
    } catch (SQLException e) {
        System.out.println("z kluczem: błąd " + e.getSQLState());
    }
    try {
        s.execute("INSERT INTO zapisy VALUES (1, 99)");
    } catch (SQLException e) {
        System.out.println("kurs 99: błąd " + e.getSQLState());
    }
}
// AND:    []
// grupa:  [Anna]
// joga: COUNT(*) [1], COUNT(student) [0]
// NOT IN:     []
// NOT EXISTS: [Ewa]
// bez klucza: Anna na Javie [2] razy
// z kluczem: błąd 23505
// kurs 99: błąd 23506`,
    grafika: { plik: 'relacje', svg: ['tabele', { title: 'Gdzie stoi numer drugiej strony', alt: 'Tabela pięciu relacji. Gdy kurs ma jednego prowadzącego, numer stoi w tabeli kursów. Gdy student ma wiele kursów i odwrotnie, powstaje tabela zapisy z parą numerów. Gdy para ma datę lub ocenę, te kolumny też trafiają do tabeli zapisy.', note: 'Zapytaj w obie strony: ile kursów ma student i ilu studentów ma kurs?', tables: [{ name: 'Relacja i jej tabela', cols: ['sytuacja', 'gdzie numer', 'klucz'], rows: [['kurs ma jednego prowadzącego', 'kolumna w kursy', 'id kursu'], ['studenci i kursy', 'tabela zapisy', '(student, kurs)'], ['zapis z datą i oceną', 'tabela zapisy', '(student, kurs)'], ['ten sam kurs co semestr', 'tabela zapisy', '(student, kurs, semestr)'], ['znajomi: osoba i osoba', 'tabela znajomi', '(a, b) oraz a < b']], cell: { '0,1': 'net', '1,1': 'ok', '2,1': 'ok', '3,1': 'ok', '4,1': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: zapisy na kursy', t: 'DAO zna tylko tabelę pośrednią i łączy ją z obiema stronami. Wszystkie pytania są jednym zapytaniem.\n\n1. **`enroll`** zapisuje od razu. Powtórkę zamienia na `false`, a nieistniejący kurs nadal jest błędem.\n2. **Data zapisu** należy do pary. Rekord `Enrollment` niesie ją razem z tytułem kursu.\n3. **`replaceCourses`** dostaje nową listę z formularza. Liczy dwie różnice zbiorów i rusza tylko je. Java zostaje z dawną datą, bo nikt jej nie dotknął.\n4. **Transakcja.** W drugiej próbie jest kurs 99. Usunięcie SQL-a też się cofa, więc lista jest taka jak przed próbą.\n5. **Wspólne kursy** dwóch osób to tabela `zapisy` połączona sama ze sobą. To samo da `retainAll` na dwóch zbiorach w Javie.\n\nNa końcu usuwamy zapis. Kurs i osoba zostają w swoich tabelach.', k: String.raw`import java.sql.*;

record Enrollment(String course, LocalDate since) { }
interface RowMapper<T> { T map(ResultSet r) throws SQLException; }

record EnrollmentDao(Connection c) {
    private int run(String sql, Object... values) throws SQLException {
        try (PreparedStatement p = c.prepareStatement(sql)) {
            for (int i = 0; i < values.length; i++) p.setObject(i + 1, values[i]);
            return p.executeUpdate();
        }
    }
    private <T> List<T> query(String sql, RowMapper<T> mapper, Object... values) throws SQLException {
        try (PreparedStatement p = c.prepareStatement(sql)) {
            for (int i = 0; i < values.length; i++) p.setObject(i + 1, values[i]);
            try (ResultSet r = p.executeQuery()) {
                List<T> result = new ArrayList<>();
                while (r.next()) result.add(mapper.map(r));
                return result;
            }
        }
    }

    boolean enroll(int student, int course, LocalDate day) throws SQLException {
        try {
            run("INSERT INTO zapisy (student, kurs, od) VALUES (?, ?, ?)", student, course, day);
            return true;
        } catch (SQLException e) {
            if ("23505".equals(e.getSQLState())) return false;       // już zapisany
            throw e;
        }
    }
    boolean leave(int student, int course) throws SQLException {
        return run("DELETE FROM zapisy WHERE student = ? AND kurs = ?", student, course) == 1;
    }
    List<Enrollment> coursesOf(int student) throws SQLException {
        return query("SELECT k.tytul, z.od FROM zapisy z JOIN kursy k ON k.id = z.kurs WHERE z.student = ? ORDER BY k.tytul",
                r -> new Enrollment(r.getString(1), r.getObject(2, LocalDate.class)), student);
    }
    List<String> studentsOf(int course) throws SQLException {
        return query("SELECT s.imie FROM zapisy z JOIN studenci s ON s.id = z.student WHERE z.kurs = ? ORDER BY s.imie",
                r -> r.getString(1), course);
    }
    List<String> common(int first, int second) throws SQLException {
        return query("SELECT k.tytul FROM zapisy a JOIN zapisy b ON b.kurs = a.kurs JOIN kursy k ON k.id = a.kurs "
                + "WHERE a.student = ? AND b.student = ? ORDER BY k.tytul", r -> r.getString(1), first, second);
    }
    void replaceCourses(int student, Set<Integer> wanted, LocalDate day) throws SQLException {
        c.setAutoCommit(false);
        try {
            Set<Integer> current = new TreeSet<>(query("SELECT kurs FROM zapisy WHERE student = ?", r -> r.getInt(1), student));
            Set<Integer> remove = new TreeSet<>(current);
            remove.removeAll(wanted);
            Set<Integer> add = new TreeSet<>(wanted);
            add.removeAll(current);
            System.out.println("  usuń " + remove + ", dodaj " + add);
            for (int course : remove) leave(student, course);
            for (int course : add) enroll(student, course, day);
            c.commit();
        } catch (SQLException | RuntimeException e) {
            c.rollback();
            throw e;
        } finally {
            c.setAutoCommit(true);
        }
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:kursy"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE studenci (id INT PRIMARY KEY, imie VARCHAR(20))");
    s.execute("CREATE TABLE kursy (id INT PRIMARY KEY, tytul VARCHAR(20))");
    s.execute("CREATE TABLE zapisy (student INT NOT NULL REFERENCES studenci, kurs INT NOT NULL REFERENCES kursy, od DATE NOT NULL, PRIMARY KEY (student, kurs))");
    s.execute("CREATE INDEX idx_zapisy_kurs ON zapisy (kurs)");
    s.execute("INSERT INTO studenci VALUES (1, 'Anna'), (2, 'Olek')");
    s.execute("INSERT INTO kursy VALUES (10, 'Java'), (20, 'SQL'), (30, 'Joga')");

    EnrollmentDao dao = new EnrollmentDao(c);
    LocalDate marzec = LocalDate.of(2026, 3, 1), maj = LocalDate.of(2026, 5, 1);
    System.out.println("zapis: " + dao.enroll(1, 10, marzec) + ", jeszcze raz: " + dao.enroll(1, 10, maj));
    dao.enroll(1, 20, marzec);
    dao.enroll(2, 10, marzec);

    dao.replaceCourses(1, Set.of(10, 30), maj);
    System.out.println("Anna: " + dao.coursesOf(1));
    try {
        dao.replaceCourses(1, Set.of(10, 99), maj);
    } catch (SQLException e) {
        System.out.println("cofnięte, Anna ma nadal " + dao.coursesOf(1).size() + " kursy");
    }
    System.out.println("na Javie: " + dao.studentsOf(10) + ", wspólne: " + dao.common(1, 2));
    System.out.println("rezygnacja: " + dao.leave(2, 10) + ", drugi raz: " + dao.leave(2, 10));
}
// zapis: true, jeszcze raz: false
//   usuń [20], dodaj [30]
// Anna: [Enrollment[course=Java, since=2026-03-01], Enrollment[course=Joga, since=2026-05-01]]
//   usuń [30], dodaj [99]
// cofnięte, Anna ma nadal 2 kursy
// na Javie: [Anna, Olek], wspólne: [Java]
// rezygnacja: true, drugi raz: false` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Ta sama osoba dwa razy na liście kursu.** Brak klucza głównego na parze.\n- **Pusty kurs ma jednego uczestnika.** `COUNT(*)` zamiast `COUNT(z.student)`.\n- **„Ma oba kursy” nie znajduje nikogo.** Dwa warunki na jednym wierszu. Użyj `IN`, `GROUP BY` i `HAVING`.\n- **Po zapisaniu formularza zniknęły daty i oceny.** Lista jest kasowana i wstawiana od nowa.\n- **Rezygnacja z jednego kursu usunęła wszystkie.** W `DELETE` podano tylko studenta.\n- **Na kursie jest o jedną osobę za dużo.** Limit sprawdzono osobno od zapisu.\n- **W PostgreSQL po powtórce pada następne polecenie.** Błąd przerwał transakcję. Użyj `ON CONFLICT DO NOTHING`.\n- **Lista uczestników kursu działa wolno.** Klucz zaczyna się od studenta. Dodaj indeks na kurs.' },
];
