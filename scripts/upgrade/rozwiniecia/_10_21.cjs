// 10/21 Sprawdzanie danych przed zapisem: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Dane od klienta bywają puste, za długie, pomylone albo złośliwe. Sprawdzasz je dwa razy. Program robi to, żeby pomóc klientowi. Baza robi to, żeby nic złego nie zostało zapisane.\n\nPo tej lekcji będziesz umieć:\n\n- ułożyć reguły w listę i pokazać wszystkie problemy naraz,\n- zdecydować, która reguła należy do programu, a która do bazy,\n- wyjaśnić, czemu `SELECT` przed `INSERT` nie chroni przed duplikatem,\n- zbudować typ, którego nie da się utworzyć ze złą wartością.' },
    2: { t: '- **Program:** szybka i miła odpowiedź. Pokazuje wszystkie błędy naraz i nazwy pól.\n- **Baza:** ostateczna pewność. `NOT NULL`, `UNIQUE`, `CHECK` i klucze obce działają także wtedy, gdy ktoś zapisuje dane skryptem.\n\nBaza nie zastąpi programu, bo zatrzymuje się na pierwszym złym polu i opisuje je swoim językiem. Program nie zastąpi bazy, bo nie widzi, co w tej samej chwili robią inni.\n\nSprawdzanie w przeglądarce to tylko wygoda. Każdy może je ominąć.' },
    3: { t: 'Przy okienku ktoś mówi: „w paszporcie brakuje podpisu, proszę uzupełnić”. To miła pomoc. Przy samolocie bramka i tak wpuszcza tylko z ważną kartą. Nie dyskutuje, ale nikogo nie przepuści.\n\nDwa miejsca nie są tu pomyłką. Bez okienka pasażer dowiedziałby się o kłopocie w ostatniej chwili. Bez bramki wystarczyłoby ominąć okienko.' },
    4: { t: 'Najpierw porządki, dopiero potem sprawdzanie. Reguła ma oglądać dokładnie to, co trafi do bazy, a nie tekst ze spacją na końcu. Tanie reguły idą przed tymi, które pytają bazę. Hasła nie porządkuj wcale, bo w nim liczy się każdy znak:' },
    5: { t: 'Reguły na liście łatwo dopisać i przetestować, każdą osobno i bez bazy. Reguła tylko odpowiada, niczego nie zapisuje. Zbierz wszystkie problemy, a nie tylko pierwszy, żeby klient poprawił formularz raz:' },
    6: { t: 'Nazwij je. Po nazwie poznasz, które pole jest złe, bo kod `23505` jest taki sam dla e-maila i loginu. `CHECK` potrafi też porównać dwie kolumny tego samego wiersza, np. `od < do`:' },
    7: { t: 'Sprawdź raz, przy tworzeniu. Dalej metoda dostaje `Email`, więc nie musi pytać, czy jest poprawny. Każde `new` przechodzi przez ten konstruktor, więc zły obiekt nie powstanie. Dwa różne typy nie dadzą się też zamienić miejscami:' },
    8: { t: 'Reguły o jednym formularzu sprawdzi program. Reguły o całej tabeli musi domknąć baza, bo między twoim `SELECT` a `INSERT` ktoś inny może zapisać swój wiersz. Taka reguła bez ograniczenia w bazie działa tylko do pierwszego tłoku:' },
    9: { t: '- Spring: `@Valid` oraz `@NotBlank`, `@Size`, `@Email` w klasie prośby. Bez `@Valid` adnotacje nic nie robią.\n- Hibernate: te same adnotacje sprawdza jeszcze raz przed zapisem.\n- OpenAPI: długości i zakresy trafiają do opisu API.\n- Kolejki i pliki z importem: to też dane z zewnątrz.\n- Rekrutacja: „czy SELECT przed INSERT chroni przed duplikatem?”.' },
    10: { t: '- `CHECK (wiek > 0)` przepuszcza `NULL`. Dodaj `NOT NULL`.\n- `isEmpty()` i same spacje: spacja to nie imię, użyj `isBlank()`.\n- Limit w programie większy niż w kolumnie: błąd dopiero z bazy.\n- Zbyt surowe reguły: nazwiska mają łączniki, apostrofy i polskie znaki.\n- `double` do pieniędzy: 0.1 nie ma w nim dokładnego zapisu.\n- `assert` jako reguła: bez opcji `-ea` nic nie robi.\n- Dobre reguły przy rejestracji, a żadnych przy edycji.\n- Sprawdzanie nie zastępuje `PreparedStatement`.' },
    11: { t: 'Dwie osoby mogą przejść sprawdzenie w tej samej chwili. W teście z jednym wątkiem nigdy tego nie zobaczysz, a w sklepie prędzej czy później pojawią się dwa konta:' },
    12: { t: '`UNIQUE` wpuści tylko jedną z nich, bo baza sprawdza i zapisuje w jednym kroku. Druga dostanie zwykłą odpowiedź „adres zajęty”, a nie błąd 500. `SELECT` wcześniej możesz zostawić jako szybką podpowiedź:' },
    13: { t: '- Reguła prawdziwa zawsze (wiek nieujemny): program i `CHECK`.\n- Reguła, która często się zmienia (rabat do 20%): tylko program.\n- Reguła o innych wierszach: `UNIQUE`, klucz obcy albo warunek w samym `UPDATE`.\n- Reguła wymagająca obcej usługi (czy adres istnieje): poza transakcją, z planem na awarię.\n- Reguła o uprawnieniach (czyje to zamówienie): w usłudze, z warunkiem w zapytaniu.' },
    14: { t: 'Uporządkuj dane, sprawdź je listą reguł i pokaż wszystkie problemy naraz. Ostatnie słowo zostaw bazie. Tam, gdzie się da, użyj typu, którego nie można utworzyć ze złą wartością. Podobne reguły w obu miejscach to nie zbędna powtórka: jedna pomaga, druga pilnuje.' },
  },
  o: {
    13: { A: 'Bo baza nie potrafi sprawdzić długości tekstu', C: 'Bo CHECK działa tylko przy UPDATE', D: 'Bo bez tego transakcja się nie zacznie' },
    14: { A: 'Żeby program mógł pominąć transakcje' , C: 'Żeby klient dostał dokładniejszy opis błędu' },
    15: { D: 'Nie, bo przeglądarka sprawdza dopiero po wysłaniu' },
    16: { D: 'Sprawdzenie, bo strip() skraca za długi tekst' },
    17: { D: 'Nie, bo hash liczy się tylko z dużych liter' },
    20: { A: 'Baza powiększy kolumnę do 80' },
    21: { A: 'Szybsze porównywanie przez equals', C: 'Pewność, że skrzynka naprawdę istnieje', D: 'Brak potrzeby UNIQUE w bazie' },
    22: { C: 'zapisywać wszystko jako tekst i sprawdzać przy odczycie' },
    23: { D: 'Dopisanie @Entity do tej klasy' },
    24: { A: 'ConstraintViolationException i 409', B: 'IllegalArgumentException i 500', D: 'HttpMessageNotReadableException i 422' },
    27: { C: 'Dodać @NotNull do listy', D: 'Dodać @Valid do klasy pozycji' },
    29: { D: 'Nie, bo CHECK działa tylko na liczbach' },
    32: { A: 'Dodać go w jednej transakcji z innymi zmianami', B: 'Usunąć najpierw indeksy', D: 'Dodać kolumnę DEFAULT i skasować starą' },
    33: { C: 'Usunąć złe wiersze bez pytania', D: 'Wpisać w złe pola 0' },
    34: { B: 'Tak, jeśli tekst ma limit długości', C: 'Tak, jeśli regex zabrania apostrofu' },
    35: { C: 'W bazie: dodać CHECK na długość', D: 'W przeglądarce: zablokować wklejanie' },
    36: { B: 'Baza zgłosi błąd 42S22', D: 'Encja zostanie odłączona od sesji' },
    37: { C: 'Obie dają tę samą ochronę', D: 'Żadna, wystarczy limit długości' },
    38: { A: 'Stałą String w każdej klasie, która jej używa', B: 'Regexem przy każdym zapisie', C: 'Liczbą int z opisem w komentarzu' },
    40: { A: 'Bo zgłosi ArithmeticException', B: 'Bo porównuje adresy w pamięci', D: 'Bo porównuje tylko część całkowitą' },
    41: { C: 'Regex \\d{4}-\\d{2}-\\d{2}', D: 'Typ String w rekordzie' },
    42: { B: 'Wynik LocalDate.now() pobrany wewnątrz reguły', C: 'Liczbę dni od 1970 roku' },
    43: { C: '1, 75, 149' , D: '-100, 1000' },
    44: { A: 'Dopisać do niego kolejne wyjątki', B: 'Usuwać plus z adresu przed zapisem', D: 'Przenieść ten sam regex do CHECK' },
    45: { A: 'Atak przez podmianę regexa w bazie', C: 'Wysłanie tak długiego tekstu, że nie mieści się w kolumnie', D: 'Regex, który przepuszcza złe dane' },
    47: { D: 'Zwrócić 500, bo awaria jest po naszej stronie' },
    48: { B: 'Trzymać listę e-maili w HashSet w pamięci', D: 'Użyć izolacji READ COMMITTED' },
    49: { C: 'W adnotacji @NotNull przy obu datach', D: 'W zapytaniu SELECT, które czyta terminy' },
    50: { A: 'Reguły wykonują się równolegle', C: 'Klient nie może wysłać złych danych' },
    51: { C: 'Gdy klient może wysłać formularz jeszcze raz', D: 'Gdy reguł jest więcej niż dziesięć' },
    52: { D: 'Walidator powinien od razu wysyłać e-mail z błędami' },
    53: { A: 'Tak, bo NULL psuje obliczenia', D: 'Nie, bo CHECK odrzuci zero' },
    54: { C: 'Zapisać tylko cyfry po numerze kraju, a kraj pominąć' },
    55: { C: 'Nie, bo ograniczenia bazy nie działają przy UPDATE', D: 'Tak, ale tylko pola, których nie zmieniono' },
    56: { A: 'Bo JSON nie pozwala na null', B: 'Bo oba oznaczają „wyczyść pole”', D: 'Bo null baza zawsze odrzuci' },
    57: { D: 'Czy mieści się w typie BigDecimal' },
    58: { A: 'Żeby nie był liczbą ujemną', B: 'Żeby mieścił się w typie long', C: 'Żeby był zapisany w adresie, a nie w treści' },
    60: { A: 'Bo JSON nie pozwala na dłuższe listy', D: 'Bo dłuższej listy nie da się sprawdzić przez @Valid' },
    61: { D: 'Nie, ale wystarczy sprawdzić nagłówek Content-Type' },
    62: { C: '@Valid na całym formularzu' },
    63: { B: 'Sama liczba podana w SET', C: 'Klucz główny towaru', D: 'commit po zapisie' },
    64: { D: 'Gdy reguła dotyczy jednej kolumny' },
    65: { D: 'Nie, ale tylko dopóki tabela jest mała' },
    66: { B: 'Brak rodzica dla klucza obcego' },
    67: { B: 'Kolumna ma typ TEXT zamiast VARCHAR', C: 'Klienci wpisują polskie znaki', D: 'Brakuje indeksu na tej kolumnie' },
    68: { B: 'Tak, ale tylko na poziomie DEBUG', D: 'Nie, w logu nie zapisuje się odmów' },
    69: { A: 'Że pole trzeba usunąć', C: 'Że kolumna w bazie ma za mały limit', D: 'Że klienci próbują włamać się do sklepu' },
    70: { B: 'Tak, gdy klasa jest w innym pakiecie' },
    72: { A: 'Rekord sam poprawi adres', B: 'Wiersz zostanie pominięty', D: 'Pole będzie miało wartość null' },
    73: { A: 'Dobra, średnik kończy każde zapytanie', C: 'Dobra, ale trzeba zakazać też apostrofów', D: 'Zła, bo średnik trzeba podwoić, jak apostrof' },
    74: { A: 'Bo bez niego strip() nie zadziała', B: 'Bo inaczej metoda zwróci null', C: 'Bo baza porównuje tylko teksty z ROOT' },
    75: { B: 'equalsIgnoreCase zamiast equals', C: 'Zamiana na wielkie litery', D: 'Podwójne strip()' },
    76: { A: 'trim() działa tylko na początku tekstu', B: 'trim() usuwa tylko jeden znak', D: 'trim() zmienia tekst tylko w pamięci bazy' },
    77: { D: 'Nie wystarczy, bo COUNT pomija nowe wiersze zawsze' },
    78: { A: 'Pozycja zapisze się z numerem, którego nie ma', B: 'Baza przywróci usunięty towar', C: 'Klucz obcy ustawi numer na NULL' },
    79: { D: '404, bo adresu nie było przy sprawdzeniu' },
    80: { D: 'Zapisywać do pierwszego złego i przerwać' },
    81: { A: 'Bo @Size działa tylko przy odczycie', C: 'Bo klient nie wysłał żadnych danych', D: 'Bo baza zwróciła 23505' },
    82: { A: 'Obie są tym samym typem pod dwiema nazwami', B: 'Jedna działa tylko w testach', C: 'Jedna jest z JDBC, a druga ze sterownika PostgreSQL' },
    83: { B: 'Z adnotacji i wyzwalacza w bazie', C: 'Z samej adnotacji z regexem w nazwie', D: 'Z kontrolera i @ExceptionHandler' },
    85: { A: 'Bo klient nie powinien wiedzieć, że się pomylił', C: 'Bo brakuje w nim kodu HTTP', D: 'Bo nie podaje nazwy tabeli' },
    87: { B: 'Nie, w jednej firmie dane są już sprawdzone', D: 'Tak, ale tylko pierwszą wiadomość' },
    88: { A: 'Bo assert nie działa na liczbach', B: 'Bo assert zgłasza wyjątek sprawdzany', D: 'Bo assert działa dopiero po zapisie' },
    90: { C: 'Zapisać inicjał' },
    92: { A: 'W bazie, przez CHECK na dwóch kolumnach', D: 'Dopiero przy pierwszym logowaniu' },
    93: { D: 'Osiem znaków, jeśli pytanie pomocnicze jest trudne' },
    94: { A: 'Czy wszystkie pola się zapisały', B: 'Czy numer został nadany', C: 'Czy polskie znaki przetrwały zapis' },
    95: { C: 'Sprawdzić, czy klasa ma adnotacje @NotNull', D: 'Uruchomić test usługi ze złymi danymi' },
    96: { A: 'Serwer nie sprawdzi tego pola', B: 'Kod odpowiedzi zmieni się na 500', D: 'Formularz wyśle pole dwa razy' },
    97: { D: 'Przenieść wszystkie reguły do bazy' },
    99: { D: 'UNIQUE i NOT NULL na kolumnie wiek' },
    100: { D: 'Im więcej zakazanych znaków, tym mniej potrzeba ograniczeń w bazie' },
  },
  w: {
    1: 'Porównanie NULL > 0 daje „nie wiadomo”, a CHECK odrzuca tylko fałsz. Wiersz bez ceny wchodzi więc bez błędu. Obowiązkowość to osobna reguła: dodaj NOT NULL.',
    2: 'NULL nie jest równy innemu NULL, więc UNIQUE nie widzi powtórki. Tak działa H2, PostgreSQL i MySQL. Jeśli pole ma być podane, dodaj NOT NULL. Od PostgreSQL 15 jest też NULLS NOT DISTINCT.',
    3: 'Dla UNIQUE to dwa różne teksty, więc jedna osoba może mieć dwa konta. Zamieniaj adres na małe litery przed zapisem albo zrób indeks na LOWER(email).',
    4: 'Spacje to znaki, więc isEmpty() widzi tekst o długości 3. isBlank() sprawdza, czy jest w nim coś poza spacjami. Reguła z isEmpty() przyjmie imię z samych spacji.',
    5: 'H2 i PostgreSQL odrzucają za długi tekst i nic nie zapisują. Obcięcia bez pytania oczekują osoby znające stary MySQL. Sprawdź długość wcześniej, żeby odpowiedzieć po ludzku.',
    6: 'Kolumna trzyma dwa miejsca po przecinku, więc baza po cichu zaokrągla 1.999 do 2.00, a nie obcina. Klient zobaczy inną cenę, niż wpisał. Jeśli tego nie chcesz, sprawdź scale() przed zapisem.',
    7: 'strip() usuwa spacje z brzegów, a toLowerCase() zamienia litery na małe. Dopiero taki tekst sprawdzaj i zapisuj. Bez tego „Anna@X.PL ” i „anna@x.pl” to dla bazy dwie osoby.',
    8: 'length() liczy jednostki UTF-16, a żaba zajmuje dwie. codePointCount liczy ją raz. PostgreSQL w VARCHAR(n) też liczy znaki, więc limit w Javie i w bazie może wyjść inaczej.',
    9: 'Dwa osobne if bez return i bez else, więc oba dopisują swój problem. Gdyby metoda kończyła się po pierwszym, klient poprawiłby e-mail i dopiero wtedy dowiedział się o wieku.',
    10: 'parseInt nie zgaduje i nie oddaje zera. To zwykła pomyłka klienta, więc złap wyjątek i odpowiedz „wpisz liczbę”, a nie kodem 500. Kompilator nie zna treści tekstu, więc nie pomoże.',
    11: '[A-Za-z] to tylko 26 liter łacińskich w dwóch rozmiarach, więc „Ż” nie pasuje. \\p{L} oznacza dowolną literę w dowolnym alfabecie. Do nazwisk dodaj jeszcze spację, łącznik i apostrof.',
    12: 'matches() wymaga, by pasował cały tekst, a po kodzie jest jeszcze „; DROP”. find() zadowala się fragmentem, więc przepuściłby śmieci. Z find() trzeba by dopisać ^ i $.',
    13: 'Baza zatrzyma się na pierwszym błędzie: przy dwóch pustych polach nazwie tylko jedno, i to swoim językiem. Klient poprawiałby formularz po kawałku.',
    14: 'Ograniczenie działa zawsze, niezależnie od tego, kto zapisuje. Program chroni tylko przed tym, co przez niego przechodzi. Klient opisu z bazy w ogóle nie powinien widzieć.',
    15: 'Wystarczy curl albo Postman i formularz w ogóle nie bierze udziału. W przeglądarce sprawdzasz dla wygody klienta, bo odpowiedź jest od razu. O bezpieczeństwie decyduje serwer.',
    16: 'Inaczej spacja na końcu może odrzucić dobry adres albo przepuścić imię z samych spacji. Zasada: reguła ma oglądać dokładnie to, co trafi do bazy.',
    17: 'Porządkuj tylko pola, w których wielkość liter i spacje nic nie znaczą. W haśle znaczą. Zamiana na małe litery bardzo zmniejsza liczbę możliwych haseł. Przyjmij je takie, jakie wpisano.',
    18: 'SELECT niczego nie rezerwuje: pokazuje stan z tamtej chwili. W naszej próbie dwa wątki zobaczyły „wolny” i oba zapisały ten sam adres. Pewność daje tylko UNIQUE.',
    19: 'Formularz może wtedy podświetlić właściwe pola i podpowiedzieć przy każdym. „Błędne dane” każą zgadywać, a tekst z bazy zdradza jej budowę. 500 oznacza awarię, a jej tu nie ma.',
    20: 'Reguła w programie mówi „w porządku”, a INSERT kończy się kodem 22001. Klient zobaczy awarię zamiast podpowiedzi. Trzymaj limity zgodne i pilnuj tego testem.',
    21: 'Zły Email nie powstanie, więc dalej nikt nie musi pytać. Kompilator nie pozwoli też pomylić adresu z imieniem w parametrach. Czy skrzynka istnieje i czy adres jest wolny, typ nie wie.',
    22: 'Sprawdzasz raz, na wejściu, a wynik zapisujesz w typie. Dalej nie trzeba pamiętać, czy ktoś już sprawdził. Sam boolean z walidatora takiej pamięci nie zostawia.',
    23: 'Bez @Valid (lub @Validated) adnotacje nic nie robią: to tylko opis przy polach. To częsta przyczyna „niedziałającej walidacji”. Test ze złym formularzem wykryje to od razu.',
    24: 'Spring rozpoznaje złe dane na wejściu, więc daje 400, a nie 500. Obsłuż ten wyjątek w @RestControllerAdvice, żeby oddać listę pól w swoim formacie.',
    25: '@NotNull odrzuca tylko null, a @NotEmpty wymaga długości większej od zera, a trzy spacje ją mają. @NotBlank szuka choć jednego znaku, który nie jest spacją. Do imienia bierz właśnie tę.',
    26: 'Większość adnotacji pomija null, tak jak CHECK w bazie. Obowiązkowość to osobna reguła, więc dodaj @NotNull. Dzięki temu @Size nadaje się też do pól nieobowiązkowych.',
    27: 'Bez @Valid przy elemencie sprawdzona będzie tylko sama lista, np. jej długość, a nie pozycje w środku. Zamówienie z ilością -5 przejdzie bez słowa.',
    28: 'Jest prawdziwa zawsze i dotyczy jednego wiersza. Promocje zmieniają się co tydzień, więc lepiej im w programie. Istnienia adresu i liczby zamówień CHECK nie zobaczy.',
    29: 'PostgreSQL nie pozwala na podzapytania w CHECK. Nawet gdy baza to dopuszcza, zmiana innego wiersza nie uruchomi sprawdzenia. Użyj UNIQUE, klucza obcego, blokady albo EXCLUDE.',
    30: 'To ograniczenie porównuje zakresy między wierszami, więc dwie osoby nie zarezerwują tych samych dni. CHECK widzi tylko jeden wiersz, a UNIQUE (pokój) pozwoliłoby na jedną rezerwację na zawsze.',
    31: 'Indeks częściowy obejmuje tylko aktywne koszyki, więc starych może być wiele. Zwykły UNIQUE na kliencie zabroniłby też historii, a CHECK nie widzi innych wierszy.',
    32: 'NOT VALID pilnuje nowych wierszy od razu, a stare sprawdza osobny krok z lżejszą blokadą. Zwykłe ADD CONSTRAINT czyta całą tabelę i przez ten czas nie wpuszcza zapisów.',
    33: 'Właściciel danych powinien zdecydować, co jest poprawne, a kopię złych wierszy zachowaj. Zero wygląda jak prawdziwa wartość, więc nikt już nie odróżni go od pomyłki.',
    34: 'O\'Brien to dobre nazwisko, a i tak zepsuje sklejone zapytanie. Z parametrem baza dostaje je jako dane, a nie jako kod. Zakazy słów i znaków da się obejść i szkodzą klientom.',
    35: 'Komentarz „2 < 3” jest poprawny, więc usuwanie znaków psuje treść. Ten sam tekst w PDF albo w e-mailu wymaga innej zamiany. React i szablony robią to domyślnie przy wyświetlaniu.',
    36: 'To mass assignment: pole z prośby trafia prosto do kolumny, której formularz nie pokazywał. Przyjmuj osobną klasę tylko z dozwolonymi polami i przepisz je do encji.',
    37: 'Zakazaną wartość prawie zawsze da się zapisać inaczej, np. wielkimi literami albo kodem znaku. Dozwolonych jest skończenie wiele, więc wszystko nowe odpada samo. Przykład: kolumny do sortowania.',
    38: 'Kompilator nie przepuści literówki, a switch przypomni o nowym statusie. Do bazy pisze też kto inny, więc dodaj tam CHECK (status IN (…)).',
    39: '0.1 zapisane w double to 0.1000000000000000055…, więc nie wiadomo, ile jest miejsc po przecinku. Porównania z zerem czy milionem zadziałają. Do pieniędzy użyj BigDecimal albo groszy.',
    40: 'equals porównuje też scale, a tu jest 2 i 1. Reguła „cena bez zmian” uzna więc, że się zmieniła. Wartości porównuj przez compareTo(…) == 0.',
    41: 'Sprawdza, czy taki dzień istnieje, i rzuca DateTimeParseException. Regex widzi tylko cyfry. Uważaj na stare SimpleDateFormat: domyślnie po cichu zamienia ją na 2 marca.',
    42: 'W teście ustawisz dowolny dzień, np. 29 lutego albo ostatnią minutę roku. LocalDate.now() wewnątrz reguły wiąże ją z prawdziwą datą, więc test jutro może dać inny wynik.',
    43: 'Pomyłki < zamiast <= wychodzą właśnie na granicach: po jednej wartości w środku i na zewnątrz z każdej strony. Liczby ze środka przejdą nawet przy błędnym warunku.',
    44: 'anna+sklep@x.pl to poprawny adres, a wyjątków nigdy nie dopiszesz wszystkich. Usunięcie plusa zmieni adres. Tylko kliknięcie w link dowodzi, że skrzynka istnieje i należy do klienta.',
    45: 'W naszej próbie (.*a){12} dla 26 liter liczył się 600 ms, a dla 30 ponad 4 s. Nowa Java łagodzi część wzorów, np. (a+)+, ale nie wszystkie. Ogranicz długość tekstu i trzymaj proste wzory.',
    46: 'Obca usługa może odpowiadać długo, a transakcja trzymałaby wtedy blokady i połączenie z puli. CHECK nie sięga poza bazę, a konstruktor nie powinien wysyłać próśb w sieć.',
    47: 'Awaria nie mówi nic o samym NIP. Można przyjąć klienta i zapisać stan „do sprawdzenia”, żeby ktoś do tego wrócił. Uznanie za poprawny na stałe zatarłoby ślad.',
    48: 'Dodaj, że SELECT wcześniej jest tylko dla wygody. synchronized i HashSet działają w jednym programie, a sklep ma zwykle kilka kopii. O wyniku decyduje wspólna baza.',
    49: 'Obiekt ze złymi datami w ogóle nie powstanie, a baza zatrzyma resztę przez CHECK (od < do). Reguła w kontrolerze zniknie, gdy ktoś doda drugi kontroler albo import.',
    50: 'Nowa reguła to nowy element listy, bez ruszania długiej metody z wieloma if. Test jednej reguły nie potrzebuje bazy ani całego formularza. Ograniczenia w bazie nadal są potrzebne.',
    51: 'Zły argument z kodu to błąd programisty: poprawi go i uruchomi ponownie. Człowiek przy formularzu wolałby zobaczyć wszystko naraz, zwłaszcza przy wielu polach.',
    52: 'Ktoś wywoła go dwa razy albo tylko dla podglądu i zmieni dane, wcale tego nie chcąc. Nazwa check() niczego takiego nie zapowiada. Zapis należy do usługi, po sprawdzeniu.',
    53: 'Średnia wieku od razu będzie zła, a zera nie odróżnisz od noworodka. NULL mówi uczciwie „nie wiemy” i AVG go pomija. Jeśli wiek jest konieczny, zapytaj klienta.',
    54: 'Np. +48123456789. Wtedy łatwo znaleźć numer i wykryć powtórkę, a klient pisze tak, jak lubi. Bez numeru kraju dwa różne telefony mogłyby wyglądać tak samo.',
    55: 'Częsty błąd: porządny formularz rejestracji i edycja bez żadnych reguł. Ktoś zakłada dobre konto, a potem zmienia imię na puste. Ograniczenia bazy działają także przy UPDATE.',
    56: 'Zwykły rekord ma w obu przypadkach null, więc nie wiadomo, czego chciał klient. Skutek to skasowany telefon, choć zmieniano tylko imię. Pomaga mapa pól albo osobny typ.',
    57: 'Inaczej ktoś kupi telefon za złotówkę: taka cena przejdzie każdą regułę formatu. Od klienta przyjmij numer towaru i ilość, a resztę policz sam.',
    58: 'Poprawny format to nie uprawnienie. Wystarczy zmienić cyfrę w adresie, żeby zobaczyć cudze zakupy. Dodaj AND klient = ? do zapytania. Ta luka ma nazwę IDOR.',
    59: 'int kończy się na ok. 2,1 miliarda i zawija się bez ostrzeżenia. Tu wychodzi 1 345 294 336, a przy ilości 200 000 000 wynik jest ujemny. Ustal górny limit i użyj Math.multiplyExact albo long.',
    60: 'Każda pozycja to pamięć, reguły i zapytania, więc jedna prośba może zająć wszystko. Każda rzecz od klienta potrzebuje górnej granicy: tekst, lista, plik, rozmiar strony.',
    61: 'Nazwę i typ, także Content-Type, podaje klient, więc może wpisać cokolwiek. Sprawdź pierwsze bajty i rozmiar. Nadaj też własną nazwę pliku, żeby nie wyszedł poza katalog.',
    62: 'Walidacja pyta, czy dane są dobre, a nie, czy już je widziała. Obie prośby są identyczne i poprawne. Klucz nadany przed wysłaniem pozwala bazie odrzucić drugą.',
    63: 'Nie ma przerwy między sprawdzeniem a zmianą, więc nikt się nie wciśnie. Zero zmienionych wierszy oznacza odmowę. SELECT stanu i osobny UPDATE taką przerwę mają.',
    64: 'Wyzwalacz łatwo przeoczyć i trudniej testować, a przy tym nie rozwiązuje sam wyścigu dwóch transakcji. Zostaw go na wyjątki. Dla jednej kolumny CHECK jest prostszy i widać go w opisie tabeli.',
    65: 'Program pomaga człowiekowi, a baza zatrzymuje resztę. Kłopotem jest dopiero rozjazd, np. 100 znaków tu i 50 tam. Test, który porównuje limity z opisem kolumn, go wykryje.',
    66: 'Druga połowa kodu mówi, która reguła z klasy 23: 23502 to NOT NULL, 23503 lub 23506 klucz obcy, 23505 powtórka. Skoro doszło do bazy, w programie brakuje reguły dla tego pola.',
    67: 'Baza zrobiła swoje, ale klient dostał awarię zamiast podpowiedzi. Dodaj regułę i podaj limit przy polu formularza. TEXT w PostgreSQL w ogóle nie ma takiego limitu.',
    68: 'Formularz zawiera dane osobowe, a czasem hasło wpisane w złe pole. Log widzi wiele osób i leży długo. Nazwy pól wystarczą, żeby zauważyć, która reguła przeszkadza.',
    69: 'Gdy myli się prawie co druga osoba, winny jest zwykle formularz. Zobacz, jaki rodzaj zapisu odpada. Może wystarczy usunąć spacje i myślniki przed sprawdzeniem.',
    70: 'Kompaktowy konstruktor działa przy każdym new, więc nie da się go pominąć. Dla null strip() rzuci NullPointerException, więc obiekt i tak nie powstanie. Lepiej dodać jasną regułę.',
    71: 'Rekord trzyma tę samą listę, którą dostał: w naszej próbie dopisanie elementu po utworzeniu zmieniło rekord. Sprawdzona lista zmieniłaby się więc po sprawdzeniu. copyOf odrzuca też null.',
    72: 'Jeden zły wiersz potrafi zatrzymać wczytanie całej listy klientów. Najpierw posprzątaj stare dane. Do ich naprawy użyj osobnego, prostego odczytu ze zwykłym String.',
    73: 'PreparedStatement przekazuje średnik jako zwykły znak danych i nic nie trzeba podwajać. Takie zakazy szkodzą klientom, a przed atakiem nie chronią, bo da się je obejść.',
    74: 'W tureckim małe I to ı, bez kropki, więc ANIA@X.PL zmieni się w anıa@x.pl. Bez podanego Locale decyduje ustawienie serwera, a wtedy ten sam klient raz się zaloguje, a raz nie.',
    75: 'Ten sam znak można zapisać jednym kodem albo literą i kropką, a equals porównuje kody. NFC składa je w jeden. Tak bywa np. w nazwach plików z macOS. Zmiana wielkości liter tego nie ruszy.',
    76: 'trim() zna tylko znaki do kodu spacji. strip() zna więcej, np. szeroką spację, ale spacji nierozdzielającej i znaku zerowej szerokości też nie usunie. Do nich potrzebny jest replaceAll.',
    77: 'Obie liczą przed zapisem drugiej, więc obie przejdą i będą 4 zamówienia. COUNT niczego nie blokuje. Zablokuj wiersz klienta przez FOR UPDATE albo użyj SERIALIZABLE z powtórką.',
    78: 'SELECT dał miłą odpowiedź, a klucz obcy daje pewność: w H2 kod 23506, w PostgreSQL 23503. Bez niego zostałaby pozycja wskazująca na nic, a raport by jej nie pokazał.',
    79: 'Dla klienta to ta sama sytuacja, tylko wykryta chwilę później. Sprawdzenie nie zawiodło: między nim a zapisem adres zajął ktoś inny. Powtórka INSERT da znów to samo.',
    80: 'Klient poprawi 12 wierszy zamiast szukać ich w 10 000. Wyjątek: plik, który ma sens tylko w całości, np. lista przelewów. Wtedy odrzuć go, ale z pełną listą błędów.',
    81: 'Dane przeszły przez kontroler niesprawdzone i zatrzymała je dopiero druga linia obrony, więc Spring widzi awarię wewnątrz. Dodaj @Valid, a klient dostanie 400 z nazwami pól.',
    82: 'jakarta.validation dotyczy adnotacji, a org.hibernate.exception ograniczeń w bazie. Zły import się skompiluje, ale catch nigdy nie zadziała i klient dostanie 500.',
    83: 'Adnotacja nosi ustawienia i message, a metoda isValid zwraca true albo false. Łączy je @Constraint(validatedBy = …). Dla null oddaj true, a obowiązkowość zostaw @NotNull.',
    84: 'Zmiana jednej cyfry psuje sumę, więc literówka wyjdzie od razu. Cudzy, ale prawdziwy numer przejdzie, bo jego suma się zgadza. Tożsamość sprawdza się inaczej.',
    85: 'Klient musiałby liczyć pola, a po zmianie formularza numer wskaże inne. Lepiej: „Wiek: wpisz liczbę od 0 do 150”. Jest nazwa i sposób poprawienia, a nie ma słów z bazy.',
    86: 'Dane były sprawdzone przy zapisie, a baza ich sama nie zmienia. Powtarzanie reguł przy odczycie kosztuje i potrafi zablokować stare wiersze. Zamiana na własne typy i tak daje kontrolę.',
    87: 'Inny zespół też ma błędy i zmienia format, a kolejka treści nie czyta. Złą wiadomość odłóż do kolejki błędów z powodem, zamiast próbować w kółko.',
    88: 'Bez opcji -ea linia nic nie robi: w naszej próbie nawet assert false przeszedł w ciszy. W testach bywa włączony, więc wszystko wygląda dobrze. Użyj if i wyjątku.',
    89: 'Rzuca NullPointerException z nazwą pola, blisko miejsca pomyłki, a nie trzy metody dalej. Klientowi się nie przyda, bo zatrzymuje się na pierwszym polu i nie podpowiada, co wpisać.',
    90: 'Limit miał chronić przed nadużyciem, a nie przed ludźmi. Ucięte imię będzie błędne na każdej fakturze. W PostgreSQL dłuższy VARCHAR nie zajmuje więcej miejsca dla krótkich tekstów.',
    91: 'Zależy od tego, co w tej samej chwili robią inni, więc program tego nie zagwarantuje. Pozostałe reguły dotyczą jednego formularza i nikt z boku ich wyniku nie zmieni.',
    92: 'Baza w ogóle nie zna tego pola, bo zapisujesz tylko hash hasła. To typowa reguła o dwóch polach formularza. Dzięki niej literówka wyjdzie teraz, a nie przy logowaniu.',
    93: 'Zalecenia NIST stawiają na długość i listę wycieków, a nie na wymuszone symbole i częste zmiany. Przymus zmiany co miesiąc kończy się hasłem Lato2026! i kolejnym numerkiem.',
    94: 'Taki test przejdzie nawet wtedy, gdy usuniesz wszystkie reguły. Dla każdej dodaj co najmniej jeden przypadek, który ją łamie, i sprawdź nazwę pola w odpowiedzi.',
    95: 'Test przez usługę do nich nie dotrze, bo wcześniej zatrzyma go program. Zapis prosto do bazy oczekuje kodu z klasy 23. Adnotacje w klasie nie dowodzą, że tabela ma ograniczenia.',
    96: 'Formularz szuka pola „email”, nie znajduje i nic nie podświetla, a klient nie wie, czemu nie poszło. Nazwy pól w błędach to część umowy z frontendem, więc warto ją przetestować.',
    97: 'Listy łatwo łączyć, a zmiana wspólnej reguły dotrze do obu miejsc. Kopie walidatora po miesiącu się rozjadą. Ograniczenia w bazie i tak obowiązują wszystkich.',
    98: 'Tanie sprawdzenia odsiewają większość pomyłek, zanim ktoś zajmie połączenie. Porządki muszą być pierwsze, bo zmieniają to, co sprawdzasz. Ostatnie słowo i tak ma baza.',
    99: 'Program pomaga człowiekowi, a baza niczego złego nie wpuści. NOT NULL jest konieczne, bo sam CHECK przepuszcza NULL. VARCHAR(3) przyjąłby „abc”, a UNIQUE tylko jedną osobę w danym wieku.',
    100: 'Obie linie są potrzebne, bo mają inne zadania: jedna rozmawia z człowiekiem, druga chroni tabelę. Przeglądarkę da się ominąć, a poprawianie złych danych później kosztuje najwięcej.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: co przepuści baza, a co program', t: 'Najpierw wkładamy do tabeli różne złe dane i patrzymy, co się stanie. Potem dwie osoby rejestrują się w tej samej chwili.\n\n1. **Wiek −5.** `CHECK` odmawia kodem 23513.\n2. **Wiek pusty.** Ten sam `CHECK` przepuszcza! Porównanie z `NULL` nie daje fałszu, tylko „nie wiadomo”, a baza odrzuca dopiero pewny fałsz. Pomaga `NOT NULL`, kod 23502.\n3. **Dwie kolumny.** `CHECK (od < do)` porównuje pola jednego wiersza. Nie zobaczy jednak innych wierszy.\n4. **Wyścig.** Oba wątki najpierw pytają „czy adres jest wolny?”, czekają na siebie i dopiero zapisują. Oba usłyszały „tak”, więc bez `UNIQUE` powstają dwa konta.\n5. **Ten sam wyścig z `UNIQUE`.** Jeden zapis się udaje, drugi dostaje kod 23505.\n\nBariera w programie ustawia wątki równo, żeby wyścig zdarzał się zawsze. W sklepie zrobi to za nią ruch w dniu promocji.', k: String.raw`import java.sql.*;

static final String URL = "jdbc:h2:mem:reguly;DB_CLOSE_DELAY=-1";

static int run(Connection c, String sql, Object... values) throws SQLException {
    try (PreparedStatement p = c.prepareStatement(sql)) {
        for (int i = 0; i < values.length; i++) p.setObject(i + 1, values[i]);
        return p.executeUpdate();
    }
}
static int count(Connection c, String sql, Object... values) throws SQLException {
    try (PreparedStatement p = c.prepareStatement(sql)) {
        for (int i = 0; i < values.length; i++) p.setObject(i + 1, values[i]);
        try (ResultSet r = p.executeQuery()) { r.next(); return r.getInt(1); }
    }
}
static void proba(Connection c, String nazwa, String sql) {
    try {
        run(c, sql);
        System.out.println(nazwa + ": zapisano");
    } catch (SQLException e) {
        System.out.println(nazwa + ": kod " + e.getSQLState());
    }
}

static void wyscig(String tabela) throws Exception {
    CyclicBarrier razem = new CyclicBarrier(2);
    List<String> wyniki = Collections.synchronizedList(new ArrayList<>());
    Callable<Void> rejestracja = () -> {
        try (Connection c = DriverManager.getConnection(URL)) {
            boolean wolny = count(c, "SELECT COUNT(*) FROM " + tabela + " WHERE email = ?", "ola@x.pl") == 0;
            razem.await();                                   // oba już sprawdziły
            if (!wolny) { wyniki.add("zajęty"); return null; }
            run(c, "INSERT INTO " + tabela + " VALUES (?)", "ola@x.pl");
            wyniki.add("zapisano");
        } catch (SQLException e) {
            wyniki.add("kod " + e.getSQLState());
        }
        return null;
    };
    try (ExecutorService threads = Executors.newFixedThreadPool(2)) {
        for (Future<Void> f : threads.invokeAll(List.of(rejestracja, rejestracja))) f.get();
    }
    Collections.sort(wyniki);
    try (Connection c = DriverManager.getConnection(URL)) {
        System.out.println(tabela + ": " + wyniki + ", kont " + count(c, "SELECT COUNT(*) FROM " + tabela));
    }
}

try (Connection c = DriverManager.getConnection(URL)) {
    run(c, "CREATE TABLE luzna (wiek INT CHECK (wiek > 0))");
    run(c, "CREATE TABLE pilna (wiek INT NOT NULL CHECK (wiek > 0))");
    run(c, "CREATE TABLE urlopy (od DATE NOT NULL, do_dnia DATE NOT NULL, CHECK (od < do_dnia))");
    proba(c, "CHECK, wiek -5", "INSERT INTO luzna VALUES (-5)");
    proba(c, "CHECK, wiek pusty", "INSERT INTO luzna VALUES (NULL)");
    proba(c, "CHECK i NOT NULL, wiek pusty", "INSERT INTO pilna VALUES (NULL)");
    proba(c, "urlop od końca", "INSERT INTO urlopy VALUES (DATE '2027-07-20', DATE '2027-07-10')");
    run(c, "CREATE TABLE bez_unique (email VARCHAR(40))");
    run(c, "CREATE TABLE z_unique (email VARCHAR(40) UNIQUE)");
}
wyscig("bez_unique");
wyscig("z_unique");
// CHECK, wiek -5: kod 23513
// CHECK, wiek pusty: zapisano
// CHECK i NOT NULL, wiek pusty: kod 23502
// urlop od końca: kod 23513
// bez_unique: [zapisano, zapisano], kont 2
// z_unique: [kod 23505, zapisano], kont 1`,
    grafika: { plik: 'pusty-w-check', svg: ['tabele', { title: 'Co zrobi CHECK z pustą wartością', alt: 'Tabela czterech wartości wieku. Warunek wiek większy od zera przepuszcza 30, odrzuca minus 5 i 0, ale przepuszcza NULL. Po dodaniu NOT NULL pusta wartość też jest odrzucana.', note: 'NULL > 0 daje „nie wiadomo”, a CHECK odrzuca tylko pewny fałsz.', tables: [{ name: 'Wiek wpisany do tabeli', cols: ['wartość', 'wiek > 0 daje', 'sam CHECK', 'CHECK i NOT NULL'], rows: [['30', 'prawda', 'przyjmuje', 'przyjmuje'], ['0', 'fałsz', 'odrzuca', 'odrzuca'], ['-5', 'fałsz', 'odrzuca', 'odrzuca'], ['NULL', 'nie wiadomo', 'przyjmuje!', 'odrzuca']], cell: { '0,2': 'ok', '0,3': 'ok', '1,2': 'host', '2,2': 'host', '1,3': 'host', '2,3': 'host', '3,2': 'no', '3,3': 'host' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: rejestracja na obóz', t: 'Formularz ma e-mail, imię, wiek oraz datę początku i końca. Usługa porządkuje dane, sprawdza reguły i zapisuje.\n\n1. **Porządki.** `clean()` usuwa spacje i zmienia adres na małe litery. Reguły oglądają już czyste dane.\n2. **Lista reguł.** Cztery pierwsze patrzą na jedno pole. Ostatnia łączy dwa: koniec musi być po początku.\n3. **Wszystkie problemy naraz.** Pierwszy formularz ma trzy i klient widzi trzy.\n4. **Baza ma ostatnie słowo.** `OLA@x.pl` po porządkach to ten sam adres. Nazwa ograniczenia w błędzie mówi, które pole jest zajęte.\n5. **Edycja używa tej samej listy.** Zmiana na puste imię też jest odrzucona.\n6. **Licznik odmów.** Po tygodniu widać, na czym klienci się mylą. Zapisujemy nazwę pola, a nie wpisaną wartość, bo to dane osobowe.\n\nReguły sprawdzisz bez bazy: to zwykłe funkcje na zwykłym rekordzie.', k: String.raw`import java.sql.*;

record Form(String email, String name, int age, LocalDate from, LocalDate to) {
    Form clean() { return new Form(email.strip().toLowerCase(Locale.ROOT), name.strip(), age, from, to); }
}
record Problem(String field, String text) {
    @Override public String toString() { return field + ": " + text; }
}
interface Rule {
    Optional<Problem> check(Form form);
    static Rule of(String field, String text, Predicate<Form> good) {
        return form -> good.test(form) ? Optional.empty() : Optional.of(new Problem(field, text));
    }
}

static final List<Rule> RULES = List.of(
        Rule.of("email", "podaj adres z @", f -> f.email().matches("[^@\\s]+@[^@\\s]+")),
        Rule.of("email", "najwyżej 40 znaków", f -> f.email().length() <= 40),
        Rule.of("imię", "wpisz imię", f -> !f.name().isBlank()),
        Rule.of("wiek", "od 7 do 17", f -> f.age() >= 7 && f.age() <= 17),
        Rule.of("koniec", "ma być po początku", f -> f.from().isBefore(f.to())));      // dwa pola

sealed interface Result permits Saved, Invalid, Taken { }
record Saved(int id) implements Result { }
record Invalid(List<Problem> problems) implements Result { }
record Taken(String field) implements Result { }

static class CampService {
    private final Connection c;
    final Map<String, Integer> refused = new TreeMap<>();
    CampService(Connection c) { this.c = c; }

    Result register(Form raw) throws SQLException {
        return save(raw, "INSERT INTO zapisy (email, imie, wiek, od, do_dnia) VALUES (?, ?, ?, ?, ?)", null);
    }
    Result edit(int id, Form raw) throws SQLException {
        return save(raw, "UPDATE zapisy SET email = ?, imie = ?, wiek = ?, od = ?, do_dnia = ? WHERE id = ?", id);
    }
    private Result save(Form raw, String sql, Integer id) throws SQLException {
        Form f = raw.clean();
        List<Problem> problems = RULES.stream().flatMap(rule -> rule.check(f).stream()).toList();
        problems.forEach(p -> refused.merge(p.field(), 1, Integer::sum));              // pole, nigdy wartość
        if (!problems.isEmpty()) return new Invalid(problems);
        try (PreparedStatement p = c.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            p.setString(1, f.email());
            p.setString(2, f.name());
            p.setInt(3, f.age());
            p.setObject(4, f.from());
            p.setObject(5, f.to());
            if (id != null) p.setInt(6, id);
            p.executeUpdate();
            if (id != null) return new Saved(id);
            try (ResultSet keys = p.getGeneratedKeys()) { keys.next(); return new Saved(keys.getInt(1)); }
        } catch (SQLException e) {
            if (!"23505".equals(e.getSQLState())) throw e;                              // awaria leci wyżej
            return new Taken(e.getMessage().toUpperCase(Locale.ROOT).contains("UQ_EMAIL") ? "email" : "inne pole");
        }
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:oboz"); Statement s = c.createStatement()) {
    s.execute("""
            CREATE TABLE zapisy (
                id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                email VARCHAR(40) NOT NULL,
                imie VARCHAR(30) NOT NULL,
                wiek INT NOT NULL,
                od DATE NOT NULL,
                do_dnia DATE NOT NULL,
                CONSTRAINT uq_email UNIQUE (email),
                CONSTRAINT ck_daty CHECK (od < do_dnia))""");
    CampService camp = new CampService(c);
    LocalDate start = LocalDate.of(2027, 7, 1), end = LocalDate.of(2027, 7, 14);
    System.out.println(camp.register(new Form("ola", "   ", 12, end, start)));
    System.out.println(camp.register(new Form(" ola@x.pl ", "Ola", 12, start, end)));
    System.out.println(camp.register(new Form("OLA@x.pl", "Olga", 13, start, end)));
    System.out.println(camp.edit(1, new Form("ola@x.pl", "", 12, start, end)));
    System.out.println(camp.edit(1, new Form("ola@x.pl", "Aleksandra", 12, start, end)));
    System.out.println("odmowy: " + camp.refused);
}
// Invalid[problems=[email: podaj adres z @, imię: wpisz imię, koniec: ma być po początku]]
// Saved[id=1]
// Taken[field=email]
// Invalid[problems=[imię: wpisz imię]]
// Saved[id=1]
// odmowy: {email=1, imię=2, koniec=1}` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Są dwa konta z tym samym adresem.** Jest `SELECT` przed `INSERT`, a brakuje `UNIQUE`.\n- **`UNIQUE` jest, a konta i tak dwa.** `Ola@x.pl` i `ola@x.pl` to dla bazy różne teksty. Zmień na małe litery albo załóż indeks na `LOWER(email)`.\n- **W kolumnie z `CHECK` są puste pola.** Zabrakło `NOT NULL`.\n- **Klient poprawia formularz pięć razy.** Program zatrzymuje się na pierwszym błędzie.\n- **Błąd 500 przy długim nazwisku.** Limit w programie jest większy niż w kolumnie.\n- **Adnotacje `@NotBlank` nic nie robią.** Przy parametrze brakuje `@Valid`.\n- **Klient nie może się zalogować, choć zna hasło.** Przy rejestracji ktoś uciął z hasła spacje.\n- **Złe dane pojawiły się po edycji.** Reguły działają tylko przy tworzeniu.' },
];
