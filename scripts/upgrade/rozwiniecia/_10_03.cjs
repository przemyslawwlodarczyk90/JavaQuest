// 10/03 Interfejs DAO: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Usługa potrzebuje danych, ale nie musi wiedzieć, skąd pochodzą. Interfejs zapisuje, co DAO potrafi, a klasa pod spodem mówi, jak to robi. Dzięki temu w teście podstawisz mapę zamiast bazy.\n\nPo tej lekcji będziesz umieć:\n\n- zapisać umowę DAO razem z zachowaniem w trudnych przypadkach,\n- napisać prostą wersję w pamięci, która nie kłamie o bazie,\n- sprawdzić obie wersje tym samym testem,\n- dodać log lub pomiar czasu bez zmiany usługi.' },
    2: { t: 'Interfejs `UserDao` to lista metod bez SQL. Klasa `JdbcUserDao` wykonuje je na bazie, a `MemoryUserDao` na mapie.\n\n- Usługa zna tylko `UserDao`.\n- Test podaje wersję w pamięci.\n- Sposób zapisu można zmienić bez dotykania usługi, np. z JDBC na Hibernate.\n\nNazwę konkretnej klasy zna jedno miejsce: to, które składa program przy starcie i pisze `new UserService(new JdbcUserDao(…))`.' },
    3: { t: 'Lampa pasuje do każdego gniazdka i nie pyta, skąd płynie prąd: z elektrowni czy z agregatu. Pasuje, bo wszyscy trzymają się tego samego kształtu i napięcia.\n\nSam kształt nie wystarczy: gniazdko z innym napięciem spali lampę. Tak samo dwie klasy z tymi samymi metodami muszą się też tak samo zachowywać. Kształt sprawdzi kompilator, a napięcie musisz sprawdzić testem.' },
    4: { t: 'Usługa patrzy na umowę, a nie na klasę z SQL. Klasa z SQL też patrzy na umowę, bo musi ją spełnić. Usługa i SQL nie znają się więc nawzajem:' },
    5: { t: 'Nazwy metod to połowa umowy. Drugą połową jest zachowanie, więc zapisz je w komentarzach. Odpowiedz w nich na trzy pytania: co przy braku danych, co przy powtórce i w jakiej kolejności:' },
    6: { t: 'Prosta, ale z tymi samymi obietnicami co baza. `TreeMap` zastępuje `ORDER BY id`, `anyMatch` zastępuje `UNIQUE`, a `ofNullable` brak wiersza. `List.copyOf` oddaje kopię, więc nikt z zewnątrz nie zmieni wnętrza DAO:' },
    7: { t: 'Metoda, która przyjmuje `UserDao`, działa z każdą wersją. `copy(UserDao source, UserDao target)` przeniesie dane z bazy do pamięci, z pamięci do bazy albo między dwiema bazami. Woła tylko `source.findAll()` i `target.insert(…)`.\n\nNajlepiej napisać tak test umowy: te same sprawdzenia uruchom na bazie i na mapie.' },
    8: { t: 'Metoda `default` ma gotową treść i korzysta z pozostałych: `existsById` woła `findById`. Piszesz ją raz i mają ją wszystkie klasy. Klasa z bazą może ją nadpisać szybszym zapytaniem.\n\nGdy raport tylko czyta, daj mu mały interfejs `UserReader`. Wtedy niczego przypadkiem nie skasuje. Ta sama klasa może spełniać i `UserReader`, i `UserWriter`.' },
    9: { t: '- Spring Data: piszesz sam interfejs, a wykonawcę tworzy biblioteka.\n- `CrudDao<T, ID>`: wspólna umowa dla wielu typów.\n- Biblioteki takie jak Mockito tworzą wykonawcę na czas testu.\n- Dekorator: klasa z tym samym interfejsem, która dostaje w konstruktorze prawdziwe DAO, dodaje coś od siebie, np. pomiar czasu, i woła je dalej.\n- Wersja na plik: program działa na laptopie bez bazy.' },
    10: { t: '- Baza oddaje `Optional.empty()`, a atrapa rzuca wyjątek.\n- Atrapa przyjmuje dwa takie same adresy, bo nie ma `UNIQUE`.\n- `HashMap` w atrapie: kolejność przypadkowa, a test raz przechodzi, raz nie.\n- Atrapa oddaje własną listę i ktoś ją zmienia z zewnątrz.\n- `findAll()` oddaje `null`: każda pętla po wyniku kończy się wyjątkiem.\n- `throws SQLException` w interfejsie: umowa zdradza, że pod spodem jest JDBC.' },
    11: { t: 'Obie metody mają ten sam podpis, więc kompilator nie widzi problemu. Usługa napisana i sprawdzona na jednej wersji zachowa się inaczej na drugiej, a zobaczy to dopiero użytkownik. Najczęściej rozjeżdżają się właśnie rzadkie przypadki: brak wiersza, powtórka i pusta lista:' },
    12: { t: 'Jedno sprawdzenie, uruchomione dla każdej wersji. Numer zawsze bierz z wyniku `insert`, bo baza nie obiecuje, że pierwszy będzie równy 1. Gdy któraś wersja nie przejdzie, popraw ją albo zmień umowę dla obu naraz:' },
    13: { t: '`T` to typ obiektu, a `ID` to typ numeru. Do wspólnej umowy trafia tylko to, co mają wszystkie typy. Szukanie po adresie dotyczy samych użytkowników, więc stoi niżej. Dziedziczenie nie jest obowiązkowe: gdy zamówień nie wolno kasować, wypisz im osobny interfejs bez `deleteById`:' },
    14: { t: '- Jedna klasa z bazą i brak testów z atrapą: interfejs możesz dodać później.\n- Usługa z zasadami do sprawdzenia: interfejs i wersja w pamięci.\n- Klasa, która tylko czyta: wąski interfejs.\n- Pomiar albo log dla każdej wersji: dekorator.\n- Skomplikowane wyszukiwanie: test na prawdziwej bazie zamiast coraz mądrzejszej atrapy.' },
    15: { t: 'Interfejs mówi, co można zrobić, a klasa, jak. Usługa ma pole typu `UserDao`, nigdy `JdbcUserDao`. Umowa to nie tylko nazwy metod, ale też: co przy braku danych, przy powtórce i w jakiej kolejności. Wspólny test pilnuje, żeby wersja w pamięci nie kłamała o bazie.' },
  },
  o: {
    1: { D: 'Zasady rejestracji nowego użytkownika' },
    3: { C: 'Żeby program miał kopię zapasową bazy' },
    16: { D: 'Błąd: interfejs nie ma getClass()' },
    18: { C: 'Kto napisał tę metodę i kiedy to zrobił', D: 'W jakiej klasie jest jej treść' },
    19: { D: 'Klasa z bazą nie będzie mogła jej wykonać' },
    21: { C: 'Nie, bo klasa z SQL nie może mieć interfejsu' },
    23: { D: 'Metodą delete, która po cichu nic nie robi' },
    24: { D: 'Typem numeru, np. Integer albo Long' },
    25: { B: 'W klasie User, jako metoda statyczna' },
    26: { C: 'Dodać do niej @Deprecated i nic więcej', D: 'Zostawić kasowanie i ostrzec w komentarzu' },
    27: { D: 'Lista będzie pusta przy drugim odczycie' },
    28: { C: 'Klucza głównego, bo on ustala kolejność wyników', D: 'Sortowania w usłudze' },
    29: { B: 'Metody default w interfejsie' },
    30: { D: 'Wywołać w nim obie klasy po kolei i porównać czas' },
    31: { A: 'Klasą, która dziedziczy po JdbcUserDao i zmienia jego zapytania SQL', B: 'Interfejsem, który łączy kilka DAO w jedno' },
    32: { C: 'Mierzyć czas całej prośby w Controllerze', D: 'Dodać do interfejsu metodę getTime()' },
    34: { C: 'Skrócić listę zapamiętanych wpisów', D: 'Nic, baza sama powiadomi dekorator' },
    35: { D: 'Interfejs UserDao, w komentarzu' },
    36: { D: 'Użyć bazy, bo tak jest najbezpieczniej' },
    38: { C: 'Wyłączenie UNIQUE na czas kopiowania' },
    39: { D: 'Dodać w usłudze limit dziesięciu wyników' },
    40: { C: 'Skompilują się, a wyjątek poleci przy starcie', D: 'Metoda zadziała tylko w klasie z bazą' },
    43: { A: 'Zatrzymać serwer bazy na czas całego testu', D: 'Nie da się tego sprawdzić bez prawdziwej sieci' },
    44: { D: 'Że baza ma za mało indeksów' },
    45: { C: 'Nie, bo interfejs nie może używać typów z java.sql' },
    46: { D: 'Wyniki wrócą w odwrotnej kolejności' },
    48: { D: 'Oddawać z atrapy ten sam obiekt przez Optional.of' },
    50: { B: 'Dokładnie pięć, jak w CRUD' },
    51: { D: 'Która klasa zawoła ją pierwsza' },
    53: { A: 'Zasada jednej odpowiedzialności, litera S w SOLID', B: 'Zasada najmniejszych uprawnień', C: 'Reguła DRY, czyli nie powtarzaj kodu' },
    55: { D: 'Interfejs przechowuje połączenie dla obu klas' },
    57: { B: 'Kompilator sam dopisze public' },
    58: { D: 'Metoda zastąpi wersję default we wszystkich klasach' },
    59: { D: 'Przez new na interfejsie, bez klamer' },
    60: { C: 'Nie uruchomi się, bo mapa jest zajęta', D: 'Pójdzie szybciej, bo dane są gotowe' },
    61: { A: 'Że numer da się odczytać z wyniku insert' },
    62: { C: 'Nie, bo Integer w mapie działa tylko do 127', D: 'Tak, ale trzeba to samo ustawić w bazie' },
    63: { B: 'Nie, bo ArrayList to klasa, a nie interfejs' },
    64: { A: 'Ile milisekund trwa pobranie strony', D: 'Szerokość tabeli na ekranie' },
    66: { D: 'Żeby inne klasy nie mogły tworzyć obiektów' },
    67: { A: 'Porównam nazwy metod w obu klasach', D: 'Kompilator sprawdzi to za mnie' },
    68: { C: 'Adres URL obcego systemu w podpisie każdej metody', D: 'Nic, te same metody wystarczą' },
    69: { A: 'Tak, bo wypisywanie to też odczyt' },
    70: { C: 'DAO są za małe i trzeba je połączyć w jedno', D: 'Konstruktor powinien mieć parametr Object[]' },
    71: { D: 'Musi zmienić nazwę metody, żeby jej nie zasłonić' },
    72: { C: 'Wyłączyć transakcję w bazie, żeby działała tak samo' },
    73: { B: 'Wątki będą na siebie czekać i test zwolni' },
    74: { C: 'Zmienić metodę na statyczną' },
    75: { D: 'Nie, bo interfejs działa tylko w jednym projekcie' },
    78: { C: 'Dać jej treść default, która rzuca wyjątek', D: 'Zawołać ją w teście, żeby nie była martwa' },
    79: { B: 'Interfejs trzeba zamienić na klasę abstrakcyjną', D: 'Umowa jest błędna i nie powinna istnieć' },
    80: { A: 'Słowo where jest zarezerwowane w Javie', D: 'Metoda zawsze pobierze całą tabelę' },
    81: { A: 'Tak, DAO wpisuje numer do podanego obiektu', B: 'Tak, bo rekord jest tylko do odczytu' },
    82: { D: 'Log musi stać po obu stronach cache' },
    83: { A: 'Usunąć @Override z pozostałych metod', B: 'Dodać import interfejsu', D: 'Zmienić implements na extends' },
    85: { B: 'Usuwać tylko wiersz z numerem 1', C: 'Dodawać w każdym teście o jeden adres więcej' },
    86: { D: 'Tak, jeśli test przeszedł trzy razy z rzędu' },
    87: { B: 'Pakiet Controllera, bo stoi najwyżej', D: 'Pakiet java.sql' },
    88: { C: 'Z nazwy metody, bo Active znaczy zawsze to samo' },
    89: { A: 'Możliwość użycia PreparedStatement', B: 'Możliwość zwrócenia Optional', C: 'Dostęp do bazy z innych pakietów' },
    90: { C: 'Używać każdej w innej usłudze', D: 'Nic, bo nazwy mówią o różnych rolach' },
    91: { A: 'Wszystkie metody zapisu trzeba przepisać', B: 'Trzeba dodać warunek if (plik)', D: 'Trzeba zmienić typ pola na FileUserDao' },
    92: { A: 'Do sprawdzenia, czy zapytanie SQL jest poprawne', D: 'Do ustalenia kolejności wyników' },
    94: { B: 'Zapisywać każdy adres dwa razy: małymi i wielkimi literami', C: 'Porównywać adresy przez == zamiast equals()' },
    95: { D: 'Kilka sekund, tak jak test z H2' },
    96: { A: 'Że DAO samo pilnuje transakcji', C: 'Że atrapa też może użyć bazy', D: 'Że połączenie jest zamykane automatycznie' },
    97: { C: 'Klasę JdbcUserDao z polem private' },
  },
  w: {
    1: 'Interfejs wylicza metody z typami, a treść z SQL mieszka w klasie, np. JdbcUserDao. Dlatego klas może być kilka. Zasady rejestracji też tu nie pasują, bo należą do usługi, a nie do miejsca, które zapisuje dane.',
    2: 'Pole typu UserDao przyjmie każdą klasę, która spełnia umowę: bazę, mapę albo dekorator. Pole typu JdbcUserDao odrzuci mapę już przy kompilacji, więc test usługi znów będzie potrzebował bazy.',
    3: 'Mapa nie wymaga uruchamiania ani tabel, a każdy test może zacząć od pustej. Znika razem z programem, więc na kopię zapasową się nie nadaje. Interfejs nie wymaga też żadnej liczby klas, to Twoja decyzja.',
    4: 'Lambda dostarcza treść findById, a existsById jest gotowe w interfejsie. Dla numeru 9 findById oddaje pusty Optional, więc isPresent() daje false. Lambda jest tu dozwolona, bo metoda abstrakcyjna jest tylko jedna.',
    5: 'rows.get(9) oddaje null, a Optional.of() go nie przyjmuje i rzuca wyjątek. Tak wygląda typowy błąd w atrapie: baza oddaje pusty Optional, a mapa wybucha. Użyj ofNullable(), wtedy obie wersje odpowiedzą tak samo.',
    6: 'Metoda ofNullable() zamienia null na pusty Optional, a jego wydruk to Optional.empty. Napis Optional[null] nigdy się nie pojawi, bo Optional nie może trzymać null w środku.',
    7: 'findAll() oddało tę samą listę, na której pracuje DAO, a nie kopię. clear() z zewnątrz wyczyścił więc „bazę”. Słowo final tu nie pomaga: chroni zmienną przed podmianą, a nie zawartość listy przed zmianą.',
    8: 'List.copyOf() oddaje listę tylko do odczytu, więc clear() rzuca wyjątek i program nie dochodzi do println. Wnętrze DAO jest bezpieczne, a błąd widać od razu w miejscu, w którym ktoś próbował zmienić wynik.',
    9: 'TreeMap układa wpisy według klucza, bez względu na kolejność dodania. Odpowiada to ORDER BY id w bazie. HashMap też mogłaby tu wypisać 1, 2, 3, ale przypadkiem, bo żadnej kolejności nie obiecuje.',
    10: 'LinkedHashMap pamięta kolejność dodania, a nie wartość klucza, więc trójka zostaje pierwsza. Nadaje się na atrapę, gdy umowa mówi „w kolejności dodania”. Gdy mówi „według numeru”, weź TreeMap.',
    11: 'Mapa pilnuje tylko powtórzonych kluczy, a tu klucze 1 i 2 są różne. Prawdziwa baza z UNIQUE na adresie odrzuciłaby drugi wpis. Test na takiej atrapie nie wykryje, że usługa nie obsługuje powtórki.',
    12: 'Pierwsze remove() usunęło wpis, a drugie nie miało już czego usunąć i oddało null. Porównanie null != null daje false. Dokładnie to obiecuje umowa: false, gdy numeru nie ma.',
    13: 'Pierwszy DELETE usunął wiersz, a drugi zmienił zero, więc 0 == 1 daje false. Brak wiersza nie jest dla bazy błędem. Mapa i baza odpowiadają tak samo, choć jedna porównuje null, a druga liczbę.',
    14: 'Dekorator najpierw dopisał „log ”, a potem zawołał prawdziwe save(). Obie zmienne mają typ Dao, więc kod, który woła save(), nie zauważy różnicy. Odwrotna kolejność wymagałaby wywołania real.save() na początku.',
    15: 'Metoda z klasy ma pierwszeństwo przed metodą default, a typ zmiennej tego nie zmienia, bo liczy się obiekt. Dzięki temu wersja z bazą podmienia pobieranie całego wiersza na lżejsze SELECT 1.',
    16: 'Typ zmiennej mówi, jakie metody wolno wołać, a getClass() pyta o sam obiekt, czyli MemoryDao. Usługa nie powinna o to pytać: jeśli musi znać klasę, umowa czegoś nie obejmuje.',
    17: 'Kompilator porównuje nazwy, parametry i typy wyników, a te są identyczne. Zachowanie opisuje komentarz, a sprawdzić może je tylko uruchomiony kod. Dlatego ten sam test puszcza się na obu klasach.',
    18: 'Brak wiersza zdarza się codziennie, a z samej nazwy findById nie widać, czy przyjdzie null, wyjątek, czy pusty Optional. Autor drugiej wersji musi to znać. Sterownik i autor kodu to nie część umowy.',
    19: 'SQLException jest sprawdzany, więc usługa musi go łapać lub przekazywać, nawet gdy pod spodem jest mapa. Interfejs może mieć throws, ale umowa zdradza wtedy JDBC. Zamień go w klasie na własny, niesprawdzany wyjątek.',
    20: 'Umowa ma mówić językiem programu: TakenException znaczy to samo dla bazy i mapy. Dzięki temu test usługi na atrapie sprawdza też obsługę powtórki. Kod 23505 zna tylko klasa JDBC, a null zgubiłby powód.',
    21: 'Interfejs daje zysk, gdy są co najmniej dwie wersje, także ta do testów. Wcześniej to tylko dodatkowy plik. Większość IDE wyciągnie interfejs z klasy jednym poleceniem, więc nic nie tracisz, czekając.',
    22: 'Umowa ma prostą nazwę, bo jej używasz najczęściej, a klasa mówi, czym różni się od innych: JDBC albo pamięć. Końcówka Impl znaczy tylko „jakaś klasa” i przestaje pomagać, gdy pojawi się druga wersja.',
    23: 'Czego nie ma w typie, tego nie da się zawołać, więc pilnuje tego kompilator. Ta sama klasa może spełniać UserReader i UserWriter. Komentarz nie zatrzyma nikogo, a pusta metoda delete okłamie wywołującego.',
    24: 'T zastępuje typ obiektu, a ID typ numeru. Zapis UserDao extends CrudDao<User, Integer> wstawia prawdziwe typy i odtąd kompilator nie pozwoli zapisać tam produktu. Nazwa T to zwyczaj od słowa type.',
    25: 'Wspólna umowa ma tylko to, co mają wszystkie typy, a produkt nie ma adresu. UserDao dziedziczy metody z CrudDao i dodaje własną. SQL w usłudze zburzyłby podział na warstwy.',
    26: 'Umowa nie powinna obiecywać czegoś, czego nie wolno robić. Metoda, która po cichu nic nie robi, jest groźna, bo wywołujący myśli, że usunął. Interfejs z samymi dozwolonymi metodami usuwa problem przed kompilacją.',
    27: 'HashMap nie obiecuje kolejności: numery 100, 3, 17 i 1 wypisała u nas jako 17, 1, 3, 100. Przy małych, kolejnych liczbach często wygląda na posortowaną, więc test długo przechodzi. Weź TreeMap albo LinkedHashMap.',
    28: 'Baza bez ORDER BY może oddać wiersze w dowolnej kolejności. Klucz główny tego nie gwarantuje, choć na małej tabeli zwykle tak wychodzi. Kolejność zmieni się np. po użyciu innego indeksu.',
    29: 'Atrapa nie zna SQL, więc literówki w zapytaniu nie zauważy, choćby testów usługi było sto. Klasę z bazą sprawdza osobny test na prawdziwej bazie, a najlepiej wspólny test umowy.',
    30: 'Metoda z parametrem UserDao przyjmie obie wersje, więc sprawdzenia piszesz raz. W JUnit robi się to klasą abstrakcyjną z metodą createDao(), którą dopisuje każda wersja. Skopiowany test szybko zacznie się różnić od oryginału.',
    31: 'Dekorator ma ten sam interfejs i trzyma w polu inne DAO, więc pasuje wszędzie tam, gdzie ono. Można je nakładać na siebie. Dziedziczenie po JdbcUserDao działałoby tylko z tą jedną klasą, a nie z mapą.',
    32: 'Proxy z java.lang.reflect tworzy obiekt dowolnego interfejsu i przechwytuje każde wywołanie. Podobnie działa AOP w Springu. Uwaga: wyjątek z metody przychodzi w InvocationTargetException, więc trzeba podać dalej jego przyczynę.',
    33: 'Dekorator oddaje zapamiętany wpis i nie pyta bazy, więc nie wie o zmianie. Każda metoda, która coś zmienia, musi usunąć wpis z pamięci. Zmiany zrobionej innym programem nie zobaczy w ogóle, dlatego wpisom daje się też termin.',
    34: 'Odpowiedź „nie ma” też jest zapamiętana i też się starzeje. Kusi myśl, że dodawanie niczego nie zmienia, ale dla numeru 7 zmienia wszystko. Usuń wpis przy insert albo w ogóle nie zapamiętuj pustych odpowiedzi.',
    35: 'Ktoś musi napisać new JdbcUserDao(…), ale wystarczy jedno miejsce przy starcie. Reszta widzi UserDao. W Springu robi to kontener. Gdy nazwę klasy zna każda usługa, podmiana wersji oznacza poprawki wszędzie.',
    36: 'Literówka „pilk” nie pasuje do żadnej wersji, więc program nie wie, czego chciał administrator. Cicha wersja w pamięci zgubi dane po restarcie, a null wybuchnie dopiero przy pierwszym zapisie. Komunikat na starcie poprawisz w minutę.',
    37: 'Metoda używa tylko umowy: findAll() na źródle i insert() na celu, więc działa dla każdej pary. Numery nadaje zwykle cel, dlatego mogą wyjść inne. Gdy inne dane na nie wskazują, zapisz pary: stary i nowy numer.',
    38: 'Przy drugim uruchomieniu skopiowane adresy zostaną pominięte, a brakujące dodane. Operację, którą można bezpiecznie powtarzać, nazywa się idempotentną. Bez tego trafisz na TakenException albo, bez UNIQUE, na podwójne konta.',
    39: 'Dla mapy z dziesięcioma wpisami wersja default wystarcza. Dla bazy oznacza pobranie milionów wierszy po to, by zostawić jeden. Klasa JDBC nadpisuje więc metodę zapytaniem z WHERE, a wywołujący niczego nie zauważy.',
    40: 'Każda z pięciu klas musi dostać nową metodę, a kompilator wskaże je wszystkie, więc żadnej nie pominiesz. Metoda default ma gotową treść i klasy skompilują się bez zmian, ale sprawdź, czy ta treść pasuje do każdej.',
    41: 'Atrapa na mapie naprawdę zapisuje i odczytuje, więc test czyta się jak zwykły kod. Mockito wygodnie udaje pojedyncze odpowiedzi, np. awarię, i działa z interfejsami. Wybór zależy od testu, a nie od zasady.',
    42: 'Metoda ma typ Optional<User>, więc brak wiersza to Optional.empty(). Test z null sprawdza sytuację, której nie ma, i zwykle kończy się NullPointerException, a prawdziwy przypadek braku zostaje bez sprawdzenia.',
    43: 'Wystarczy klasa anonimowa z tym samym interfejsem, której metody rzucają wyjątek. Test sprawdzi wtedy, co zobaczy użytkownik. Zatrzymywanie serwera jest wolne, trudne do powtórzenia i przeszkadza innym.',
    44: 'Usługa pyta o klasę, bo potrzebuje czegoś, czego nie ma w umowie. Mapa i każda nowa wersja ominą ten if i zachowają się inaczej. Dodaj brakującą operację do interfejsu, niech każda klasa wykona ją po swojemu.',
    45: 'Mapa i plik nie wiedzą, co zrobić z Connection, a usługa musiałaby je skądś brać. Kompilator na to pozwala, ale szczegół JDBC trafia wtedy do umowy. Połączenie lub DataSource podaj w konstruktorze klasy JDBC.',
    46: 'Pętla for po null rzuca NullPointerException, a size() i stream() też. Każdy wywołujący musiałby pamiętać o dodatkowym if. Pusta lista działa wszędzie bez warunku: pętla po prostu nie wykona się ani razu.',
    47: 'Mapa trzyma ten sam obiekt, który dostała usługa, więc setter zmienia go od razu także w mapie. W bazie bez UPDATE zostaje stara wartość. Test jest zielony, a program gubi zmiany.',
    48: 'Rekord nie ma setterów, więc zmiana tworzy nowy obiekt, a mapa bez update() trzyma stary i test pokaże błąd. Podobnie zadziała przechowywanie kopii. Oddawanie tego samego obiektu w Optional niczego nie chroni.',
    49: 'Taka atrapa sama wymaga testów i może mieć inne błędy niż baza. Ma być prosta: mapa, numer i sprawdzenie powtórek. Skomplikowane wyszukiwanie sprawdzaj tam, gdzie naprawdę działa, czyli na bazie.',
    50: 'Każda metoda to praca dla każdej wersji, więc te „na zapas” kosztują od razu, a zysk jest niepewny. Jedna metoda execute(sql) wygląda na wygodną, ale przenosi SQL do usługi i mapa jej nie wykona.',
    51: 'Zwykle rozpoznaje po numerze: brak numeru to nowy wiersz. Ale co z numerem, którego w bazie nie ma? Jedna wersja doda, druga nic nie zrobi. Osobne insert i update są często czytelniejsze, bo nie trzeba zgadywać.',
    52: 'Kod usługi pisze if (!updated) i na tym polega. Nowa wersja z wyjątkiem ominie ten warunek i przerwie działanie. Wyjątek może być lepszym pomysłem, ale wtedy zmień umowę, wszystkie klasy i miejsca wywołań.',
    53: 'Zasada Liskov mówi: obiekt podtypu ma działać wszędzie tam, gdzie oczekujesz typu z umowy. Te same metody nie wystarczą, liczy się zachowanie. W praktyce: test umowy przechodzi dla każdej klasy.',
    54: 'Interface Segregation: kto tylko czyta, nie powinien zależeć od metod zapisu. Myli się z D, które mówi o czym innym: by zależeć od umowy, a nie od konkretnej klasy. Przykładem I są UserReader i UserWriter.',
    55: 'Usługa zna UserDao i klasa z SQL zna UserDao, a siebie nawzajem nie znają. To odwrócenie zależności, litera D w SOLID. Zmiana zapytań nie dotyka zasad, a interfejs żadnych danych ani połączenia nie przechowuje.',
    56: 'Spring Data tworzy przy starcie proxy, czyli obiekt wymyślony w czasie działania. Treść zapytań zgaduje z nazw metod, np. findByEmail. Dlatego literówka w nazwie wychodzi przy starcie, a nie przy kompilacji.',
    57: 'Metody interfejsu są publiczne, nawet gdy tego nie napiszesz. W klasie brak słowa oznacza dostęp pakietowy, czyli słabszy. Kompilator odpowie: „attempting to assign weaker access privileges; was public”.',
    58: 'Z @Override kompilator sprawdza, czy taka metoda jest w interfejsie. Przy deletById odpowie: „method does not override or implement a method from a supertype”. Na szybkość i dostęp ten zapis nie wpływa.',
    59: 'Interfejs z jedną metodą abstrakcyjną przyjmuje lambdę, więc cała atrapa to () -> 5. Przy dwóch takich metodach trzeba już klasy. To kolejny powód, by trzymać interfejsy małe.',
    60: 'Pole static jest jedno dla całego programu, więc wpisy z pierwszego testu widzi drugi. Wynik zależy wtedy od kolejności testów. JUnit tworzy nowy obiekt klasy testowej, ale statycznych pól nie czyści.',
    61: 'Baza wydaje numer przed zapisem i nie oddaje go po błędzie ani po rollback(), więc zostają dziury. Umowa obiecuje tylko, że numer jest inny niż pozostałe. Bierz go z wyniku insert, a nie wpisuj na sztywno.',
    62: 'Umowa nie mówi o wartości, więc 1000 jest tak samo dobre jak 1. Pomaga to wykryć kod, który po cichu liczy na numer 1. W prawdziwej bazie numery też rzadko zaczynają się tam, gdzie zakłada test.',
    63: 'ArrayList implementuje List, więc każdy ArrayList jest też List i nie trzeba rzutować. Wywołujący zna tylko List, dlatego możesz później oddać inną listę, np. z List.copyOf(), bez zmian w reszcie kodu.',
    64: 'Obie numeracje są w użyciu: Spring Data liczy strony od 0, a ludzie od 1. Bez zapisu jedna wersja odda pierwsze dziesięć wierszy, a druga następne. Pomyłka o całą stronę nie daje błędu, tylko złe dane.',
    65: 'Brak atrapy widać od razu, a niezgodna daje zielone testy przy błędnym programie. Taka fałszywa pewność trwa do pierwszego klienta. Usuwa ją test umowy uruchomiony na obu wersjach.',
    66: 'Usługa zna tylko metody, więc w teście dostaje mapę, a w programie bazę. Interfejs nie przyspiesza kodu, a JDBC go nie wymaga. Dodaj uczciwie: przy jednej wersji i braku testów z atrapą nie jest konieczny.',
    67: 'Tylko uruchomienie tych samych sprawdzeń pokaże różnice w zachowaniu, bo kompilator widzi same podpisy. Wymień, co sprawdzasz: brak wiersza, powtórkę, kolejność i wynik drugiego usunięcia.',
    68: 'Podpisy metod mogą zostać, ale sieć dokłada nowe kłopoty: brak odpowiedzi albo odpowiedź po minucie. Umowa musi wskazać, jaki wyjątek je oznacza. Nazwy kolumn obcego systemu to jego szczegół i nic Ci po nich.',
    69: 'Kompilator na to pozwala, ale strona i raport chcą danych, a nie tekstu w konsoli serwera. Oddaj listę, a każdy pokaże ją po swojemu. Wypisywanie to zadanie najwyższej warstwy.',
    70: 'Sześć zależności to zwykle kilka tematów w jednej klasie, a test wymaga sześciu atrap. Połączenie DAO w jedno tylko ukryje problem. Podziel usługę według tematów i sprawdź, które DAO są potrzebne której części.',
    71: 'Wersja default działa u wszystkich, ale dla bazy pętla to osobna podróż dla każdego wiersza. Klasa JDBC nadpisuje ją i wysyła paczkę przez addBatch(). Nazwa zostaje ta sama, więc wywołujący nic nie zmienia.',
    72: 'Umowa milczała o błędzie w środku listy, więc każda wersja zrobiła po swojemu. Ustal „wszystko albo nic”, a w atrapie sprawdź całą listę, zanim dodasz pierwszy wpis. Test ma sprawdzać też stan po wyjątku.',
    73: 'TreeMap nie jest przygotowana na kilka wątków. W naszej próbie z ośmioma gubiła wpisy, rzucała NullPointerException, a niektóre wątki się zawiesiły. Weź ConcurrentSkipListMap i AtomicInteger albo prawdziwą bazę.',
    74: 'Metoda używa samego findAll(), więc wystarczy jej UserReader. Proś o tyle, ile potrzebujesz: przyjmie wtedy bazę, mapę i dekorator. Dodanie Connection jeszcze mocniej przywiązałoby ją do JDBC.',
    75: 'Własna biblioteka to wydawanie wersji, poprawki i zgodność z obydwoma projektami. Gotowe rozwiązanie ma to za sobą. Jeśli wspólny kod to jeden mały interfejs, dwie kopie też są do przyjęcia.',
    76: 'User::id to odwołanie do metody, czyli przepis „weź obiekt i oddaj jego numer”. Nic się jeszcze nie wywołuje. Klasa zapamiętuje przepis i używa go przy zapisie, więc działa dla wielu typów, nie znając ich pól.',
    77: 'Pod takim strumieniem stoi otwarty ResultSet, więc bez zamknięcia wycieka polecenie i połączenie. Użyj try (var users = dao.stream()). Strumień można też przeczytać tylko raz, inaczej niż listę.',
    78: 'Każda wersja musi mieć tę metodę, choć nikt z niej nie korzysta. Jeśli kiedyś się przyda, znajdziesz ją w historii zmian. Zawołanie jej tylko w teście utrzyma martwy kod przy życiu.',
    79: 'Nowa potrzeba programu to nowa metoda w umowie i w klasach, więc wspólna zmiana jest zwyczajna. Niepokoi co innego: gdy zmieniasz umowę tylko z powodu szczegółu w SQL, np. nazwy kolumny.',
    80: 'Parametr z kawałkiem SQL wykona tylko baza, a mapa musiałaby go rozumieć. Do tego wklejany tekst grozi SQL Injection. Lepszy jest obiekt z filtrami, np. UserFilter(city, active), z którego każda wersja zrobi, co umie.',
    81: 'Numer nadaje baza, więc przed zapisem obiekt go nie ma, a rekordu nie da się uzupełnić. DAO tworzy zatem nowy obiekt i go oddaje. Używaj wyniku, bo w argumencie numeru nadal nie ma.',
    82: 'Wywołanie idzie od zewnątrz do środka. Gdy cache stoi pierwszy i zna odpowiedź, log w ogóle nie zostanie zawołany, więc zapisze tylko pytania do bazy. Odwrotnie zobaczysz wszystkie prośby, także te z pamięci.',
    83: 'Klasa obiecała całą umowę, a jednej metody brakuje. Dopisz ją z tym samym podpisem i słowem public. Często winna jest literówka w nazwie albo inny typ parametru: metoda jest, ale kompilator jej nie uznaje.',
    84: 'Głośny wyjątek od razu pokaże, że ktoś jednak używa tej metody. Cicha, pusta treść dałaby zielony test i fałszywy obraz. Jeszcze lepszy byłby wąski interfejs, w którym takiej metody po prostu nie ma.',
    85: 'Transakcja z rollback cofa wszystko, co test zapisał, a nowa baza H2 w pamięci pod inną nazwą powstaje w ułamku sekundy. Bez tego drugi test trafi na zajęty adres i wynik będzie zależał od kolejności.',
    86: 'JDBC daje wspólne metody, ale SQL wykonuje baza, a bazy różnią się składnią, typami i porównywaniem tekstu. Interfejs tego nie wyrówna. PostgreSQL w kontenerze uruchomi w teście np. Testcontainers.',
    87: 'Interfejs opisuje, czego potrzebują zasady, więc naturalnie mieszka przy nich. Pakiet z SQL importuje wtedy umowę, a pakiet z zasadami nie importuje niczego z bazy. Odwrotny układ działa, ale usługa zależy od pakietu z JDBC.',
    88: 'Jedna wersja policzy niezablokowanych, a druga logujących się w tym miesiącu, i obie będą miały zgodny podpis. Zapisz definicję w komentarzu i sprawdź testem na danych, w których te dwie liczby się różnią.',
    89: 'Wywołanie statyczne jest wpisane na stałe w kod usługi, więc test nie ma czego podmienić. Obiekt za interfejsem przychodzi z zewnątrz. Sam SQL, PreparedStatement i Optional działają w obu przypadkach.',
    90: 'Trzy umowy na to samo to trzy razy więcej poprawek i ciągłe pytanie, której użyć. Wybierz jedną nazwę i przenieś wywołania. Czwarta, łącząca, tylko powiększy zamieszanie.',
    91: 'Usługa zna tylko UserDao, więc nie wie, że dane trafiają do pliku. Piszesz jedną klasę i zmieniasz miejsce, które składa program. Zanim jej zaufasz, uruchom na niej ten sam test umowy.',
    92: 'Po złym formularzu licznik ma wynosić 0, czyli usługa odmówiła przed zapisem. Nie przesadzaj jednak: test, który liczy każde wywołanie, psuje się przy każdej zmianie w środku, choć wynik jest nadal dobry.',
    93: 'Operator == sprawdza, czy to ten sam obiekt, a nie ten sam tekst. Napisy wpisane w kodzie są wspólne, więc test przejdzie, ale adres z formularza to nowy obiekt i porównanie da false. Użyj equals().',
    94: 'Gdy obie strony porównania mają małe litery, wielkość przestaje mieć znaczenie. Baza zwykle rozróżnia litery, więc sama tego nie załatwi. Najprościej zrobić to raz, w usłudze lub w typie Email.',
    95: 'Nie ma sieci, dysku ani tabel, jest tylko praca w pamięci. Dzięki temu po każdej zmianie uruchomisz setki takich testów. Gdy test trwa sekundy, sprawdź, czy usługa nie sięga jednak do bazy.',
    96: 'Connection to pojęcie JDBC, a mapa i plik go nie mają, więc musiałyby udawać. Do tego każdy mógłby podmienić połączenie w trakcie pracy. Podaj je albo DataSource w konstruktorze klasy JDBC.',
    97: 'Klasa JDBC może spełniać i UserDao, i PasswordStore, więc niczego nie kopiujesz. Usługa haseł widzi tylko swoje dwie metody, a atrapa do testu też ma dwie zamiast 45. To zasada małych interfejsów w praktyce.',
    98: 'Z podpisu widać, co podać, co wróci i że wyniku może nie być. Object nie mówi nic i wymaga rzutowania, a ResultSet z Connection zdradza JDBC. Dobra umowa odpowiada na pytania, zanim ktoś zajrzy do środka.',
    99: 'Nazwę kolumny powinna znać tylko klasa JDBC i jej test. Jeśli psuje się test usługi, SQL przeciekł wyżej, np. przez ResultSet albo warunek w napisie. Przenieś go do DAO, zamiast poprawiać test.',
    100: 'Podpisy sprawdza kompilator, a zachowanie dopiero wspólny test. Trzy rzeczy ustal zawsze: brak danych, powtórkę i kolejność. Atrapa, która działa inaczej niż baza, daje zielone testy i błędny program.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: atrapa, która kłamie', t: 'Trzy klasy mają te same metody: baza, dobra wersja w pamięci i wersja napisana w pośpiechu. Kompilator przyjmuje wszystkie. Ten sam test umowy pokazuje różnice.\n\n1. **Brak wiersza.** `Optional.of(null)` rzuca `NullPointerException`. Baza oddaje `Optional.empty()`.\n2. **Powtórzony adres.** Baza ma `UNIQUE`, a pospieszna atrapa przyjmuje drugi raz to samo. Test usługi oparty na niej nigdy nie zobaczy odmowy.\n3. **Oddana lista.** `findAll()` daje prawdziwą listę. Ktoś ją czyści i czyści też „bazę”.\n4. **Usuwanie nieistniejącego.** Obietnica mówi `false`, a atrapa zawsze odpowiada `true`.\n\nTest umowy jest jeden i przyjmuje `UserDao`. Nie wie, kogo sprawdza, dlatego każda nowa wersja dostaje go za darmo.', k: String.raw`import java.sql.*;

record User(int id, String email) { }
static class TakenException extends RuntimeException { }

interface UserDao {
    User insert(String email);              // powtórzony adres: TakenException
    Optional<User> findById(int id);        // brak: Optional.empty()
    List<User> findAll();                   // według numeru, nigdy null
    boolean deleteById(int id);             // false, gdy numeru nie ma
}

static class MemoryUserDao implements UserDao {
    private final Map<Integer, User> rows = new TreeMap<>();
    private int lastId;
    public User insert(String email) {
        if (rows.values().stream().anyMatch(u -> u.email().equals(email))) throw new TakenException();
        User user = new User(++lastId, email);
        rows.put(user.id(), user);
        return user;
    }
    public Optional<User> findById(int id) { return Optional.ofNullable(rows.get(id)); }
    public List<User> findAll() { return List.copyOf(rows.values()); }
    public boolean deleteById(int id) { return rows.remove(id) != null; }
}

static class HastyUserDao implements UserDao {
    private final List<User> rows = new ArrayList<>();
    public User insert(String email) { User u = new User(rows.size() + 1, email); rows.add(u); return u; }
    public Optional<User> findById(int id) { return Optional.of(rows.stream().filter(u -> u.id() == id).findFirst().orElse(null)); }
    public List<User> findAll() { return rows; }
    public boolean deleteById(int id) { rows.removeIf(u -> u.id() == id); return true; }
}

static class JdbcUserDao implements UserDao {
    private final Connection c;
    JdbcUserDao(Connection c) { this.c = c; }
    interface Work<T> { T run(PreparedStatement p) throws SQLException; }
    private <T> T run(String sql, Work<T> work) {
        try (PreparedStatement p = c.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            return work.run(p);
        } catch (SQLException e) {
            if ("23505".equals(e.getSQLState())) throw new TakenException();
            throw new IllegalStateException(sql, e);
        }
    }
    private static List<User> read(PreparedStatement p) throws SQLException {
        try (ResultSet row = p.executeQuery()) {
            List<User> users = new ArrayList<>();
            while (row.next()) users.add(new User(row.getInt("id"), row.getString("email")));
            return users;
        }
    }
    public User insert(String email) {
        return run("INSERT INTO uzytkownicy (email) VALUES (?)", p -> {
            p.setString(1, email);
            p.executeUpdate();
            try (ResultSet keys = p.getGeneratedKeys()) { keys.next(); return new User(keys.getInt(1), email); }
        });
    }
    public Optional<User> findById(int id) {
        return run("SELECT id, email FROM uzytkownicy WHERE id = ?", p -> { p.setInt(1, id); return read(p).stream().findFirst(); });
    }
    public List<User> findAll() { return run("SELECT id, email FROM uzytkownicy ORDER BY id", p -> read(p)); }
    public boolean deleteById(int id) {
        return run("DELETE FROM uzytkownicy WHERE id = ?", p -> { p.setInt(1, id); return p.executeUpdate() == 1; });
    }
}

static String proba(Callable<Boolean> krok) {
    try {
        return krok.call() ? "tak" : "NIE";
    } catch (Exception e) {
        return e.getClass().getSimpleName();
    }
}

static boolean odmawia(Runnable krok) {
    try { krok.run(); return false; } catch (TakenException e) { return true; }
}

static void umowa(String nazwa, UserDao dao) {
    User anna = dao.insert("anna@x.pl");
    dao.insert("olek@x.pl");
    System.out.println(nazwa
            + ": brak to empty " + proba(() -> dao.findById(anna.id() + 100).isEmpty())
            + ", powtórka odrzucona " + proba(() -> odmawia(() -> dao.insert("anna@x.pl")))
            + ", drugie usunięcie to false " + proba(() -> dao.deleteById(anna.id()) && !dao.deleteById(anna.id()))
            + ", lista jest kopią " + proba(() -> {
                int przed = dao.findAll().size();
                try { dao.findAll().clear(); } catch (UnsupportedOperationException e) { /* też dobrze */ }
                return dao.findAll().size() == przed;
            }));
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:umowa"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE uzytkownicy (id INT AUTO_INCREMENT PRIMARY KEY, email VARCHAR(50) UNIQUE)");
    umowa("baza", new JdbcUserDao(c));
    umowa("pamięć", new MemoryUserDao());
    umowa("pośpiech", new HastyUserDao());
}
// baza: brak to empty tak, powtórka odrzucona tak, drugie usunięcie to false tak, lista jest kopią tak
// pamięć: brak to empty tak, powtórka odrzucona tak, drugie usunięcie to false tak, lista jest kopią tak
// pośpiech: brak to empty NullPointerException, powtórka odrzucona NIE, drugie usunięcie to false NIE, lista jest kopią NIE`,
    grafika: { plik: 'obietnice', svg: ['tabele', { title: 'Cztery obietnice umowy', alt: 'Tabela czterech sytuacji. Baza i dobra wersja w pamięci zachowują się tak samo. Wersja pisana w pośpiechu rzuca wyjątek przy braku wiersza, przyjmuje powtórkę, zawsze mówi true przy usuwaniu i oddaje prawdziwą listę.', note: 'Podpisy metod są identyczne. Różnicę widzi tylko test umowy.', tables: [{ name: 'Ta sama metoda, różne zachowanie', cols: ['sytuacja', 'baza', 'dobra pamięć', 'pośpiech'], rows: [['nie ma wiersza', 'empty', 'empty', 'wyjątek'], ['powtórzony adres', 'TakenException', 'TakenException', 'przyjmuje'], ['usunięcie braku', 'false', 'false', 'true'], ['lista z findAll', 'nowa', 'kopia', 'prawdziwa']], cell: { '0,1': 'ok', '0,2': 'ok', '0,3': 'no', '1,1': 'ok', '1,2': 'ok', '1,3': 'no', '2,1': 'ok', '2,2': 'ok', '2,3': 'no', '3,1': 'ok', '3,2': 'ok', '3,3': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: licznik, wąska umowa i kopia danych', t: 'Jeden interfejs wystarczy, żeby dołożyć cztery rzeczy bez zmiany istniejących klas.\n\n1. **`UserReader` i `UserWriter`** to dwie małe umowy. `UserDao` łączy je w jedną.\n2. **Raport** dostaje tylko `UserReader`. Nie skasuje nikogo przez pomyłkę, bo nie widzi takiej metody.\n3. **`existsById`** jest metodą `default`. Nikt jej nie pisał w klasie, a i tak działa.\n4. **`CountingUserDao`** to dekorator. Ma w środku inne DAO, liczy wywołania i przekazuje je dalej. Ten sam pomysł służy do logów i pomiaru czasu.\n5. **`copy`** przenosi dane między dowolnymi wersjami. Tu z pamięci do pliku i z pliku do nowej pamięci. Numery nadaje odbiorca, więc mogą się zmienić. Dlatego do porównania bierzemy adresy.\n\nUsługa nie wie, czy ma licznik, plik czy mapę. Decyduje o tym jedno miejsce na dole programu.', k: String.raw`record User(int id, String email) { }

interface UserReader {
    Optional<User> findById(int id);
    List<User> findAll();
    default boolean existsById(int id) { return findById(id).isPresent(); }
}
interface UserWriter { User insert(String email); }
interface UserDao extends UserReader, UserWriter { }

static class MemoryUserDao implements UserDao {
    private final Map<Integer, User> rows = new TreeMap<>();
    private int lastId;
    public User insert(String email) { User u = new User(++lastId, email); rows.put(u.id(), u); return u; }
    public Optional<User> findById(int id) { return Optional.ofNullable(rows.get(id)); }
    public List<User> findAll() { return List.copyOf(rows.values()); }
}

static class FileUserDao implements UserDao {
    private final Path file;
    FileUserDao(Path file) { this.file = file; }
    public List<User> findAll() {
        try {
            List<User> users = new ArrayList<>();
            for (String line : Files.readAllLines(file)) {
                String[] parts = line.split(";");
                users.add(new User(Integer.parseInt(parts[0]), parts[1]));
            }
            return users;
        } catch (IOException e) {
            throw new UncheckedIOException(e);               // umowa nie wspomina o plikach
        }
    }
    public Optional<User> findById(int id) { return findAll().stream().filter(u -> u.id() == id).findFirst(); }
    public User insert(String email) {
        int id = findAll().stream().mapToInt(User::id).max().orElse(100) + 1;
        try {
            Files.writeString(file, id + ";" + email + "\n", StandardOpenOption.APPEND);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
        return new User(id, email);
    }
}

static class CountingUserDao implements UserDao {
    private final UserDao target;
    final Map<String, Integer> calls = new TreeMap<>();
    CountingUserDao(UserDao target) { this.target = target; }
    private UserDao count(String name) { calls.merge(name, 1, Integer::sum); return target; }
    public User insert(String email) { return count("insert").insert(email); }
    public Optional<User> findById(int id) { return count("findById").findById(id); }
    public List<User> findAll() { return count("findAll").findAll(); }
}

static void copy(UserReader source, UserWriter target) {
    for (User user : source.findAll()) target.insert(user.email());
}

static String report(UserReader users) {                     // tylko czyta
    return users.findAll().size() + " kont, nr 1: " + users.existsById(1) + ", nr 101: " + users.existsById(101);
}

Path file = Files.createTempFile("uzytkownicy", ".txt");
try {
    UserDao memory = new MemoryUserDao();
    memory.insert("anna@x.pl");
    memory.insert("olek@x.pl");
    CountingUserDao onDisk = new CountingUserDao(new FileUserDao(file));
    copy(memory, onDisk);
    UserDao back = new MemoryUserDao();
    copy(onDisk, back);

    System.out.println("pamięć: " + report(memory));
    System.out.println("plik:   " + report(onDisk));
    System.out.println("wywołania: " + onDisk.calls);
    System.out.println("adresy te same: " + memory.findAll().stream().map(User::email).toList()
            .equals(back.findAll().stream().map(User::email).toList()));
} finally {
    Files.delete(file);
}
// pamięć: 2 kont, nr 1: true, nr 101: false
// plik:   2 kont, nr 1: false, nr 101: true
// wywołania: {findAll=2, findById=2, insert=2}
// adresy te same: true` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Testy są zielone, a program na bazie rzuca wyjątek.** Atrapa zachowuje się inaczej niż baza. Uruchom dla obu ten sam test umowy.\n- **Test raz przechodzi, raz nie.** `HashMap` w atrapie albo brak `ORDER BY` w zapytaniu.\n- **Zmiana JDBC na Hibernate wymaga poprawek w usługach.** Umowa ma `throws SQLException` albo usługa zna klasę `JdbcUserDao`.\n- **Dane w atrapie same znikają.** `findAll()` oddało prawdziwą listę i ktoś ją zmienił.\n- **`NullPointerException` w pętli po wyniku.** `findAll()` oddało `null` zamiast pustej listy.\n- **Trzeba pisać puste metody, których klasa nie potrzebuje.** Umowa jest za szeroka. Podziel ją.\n- **Licznik pokazuje mniej wywołań niż było.** Ktoś dostał DAO bez dekoratora.' },
];
