// 09/09 UPDATE z Javy: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Ola zmieniła w panelu telefon klienta, a Marek w tej samej chwili adres. Zapisali oboje, a telefon wrócił do starego. Nikt nie dostał błędu. W tej lekcji nauczysz się zmieniać dane tak, żeby niczyja praca nie znikała, a liczniki i stany się zgadzały.\n\nPo tej lekcji będziesz umieć:\n\n- odczytać z liczby wierszy, co się stało,\n- wpisać zasadę do `WHERE`, zamiast sprawdzać ją wcześniej,\n- wykryć, że ktoś zmienił dane w międzyczasie,\n- przeprowadzić dużą zmianę bez zatrzymywania sklepu.' },
    2: { t: '`UPDATE` wysyłasz przez `executeUpdate()`. Dostajesz liczbę wierszy, które pasowały do `WHERE`. Ta liczba to jedyna wiadomość, czy cokolwiek się stało: gdy nie pasuje żaden wiersz, nie ma wyjątku, jest zero.\n\nLiczą się wiersze pasujące, a nie zmienione. Ustawienie telefonu na taki sam jak był też daje 1. Wyjątek pojawia się dopiero wtedy, gdy zmiana łamie zasadę tabeli, np. `UNIQUE` albo `CHECK`.' },
    3: { t: 'Prosisz dozorcę: „wymień zamek w mieszkaniu 7”. Mówi potem „wymieniłem 1” albo „0, nie ma takiego mieszkania”. A jeśli zapomnisz podać numer, wymieni zamki w całym bloku i zamelduje „wymieniłem 60”. Warto słuchać, co melduje, i porównać z tym, o co prosiłeś. Dozorca nie zapyta, czy na pewno: wykonuje polecenie dokładnie tak, jak je zapisano.' },
    4: { t: 'Każda liczba mówi co innego. Zero to brak wiersza albo niespełniony warunek. Jeden to zwykły sukces przy zmianie po kluczu. Więcej niż spodziewane to znak, że warunek jest za szeroki, i powód do `rollback()`:' },
    5: { t: 'Metoda sama pilnuje, żeby zmienił się dokładnie jeden wiersz. Wyjątek jest wygodniejszy niż zwrócona liczba, bo o liczbie łatwo zapomnieć. W komunikacie podaj numer, którego szukano. Parametry ustawiaj w kolejności z SQL: `id` stoi na końcu, a nie na początku:' },
    6: { t: 'Zasadę wpisz do `WHERE`. Baza sprawdzi ją w chwili zmiany i nikt nie wejdzie pomiędzy. W naszej próbie dwie osoby naraz sięgnęły po ostatnią sztukę: jedna dostała 1, druga 0:' },
    7: { t: 'Oboje odczytali ten sam stan i oboje zapisali „swój”. To „zgubiona zmiana” (lost update). W naszej próbie na H2 osiem wątków dodawało do licznika po 250 razy. Przy odczycie i zapisie z Javy z 2000 zmian zostały 324, a przy `n = n + 1` wszystkie:' },
    8: { t: 'Formularz trzyma numer wersji, którą ktoś widział. Zapis przechodzi tylko wtedy, gdy wersja w bazie jest nadal ta sama. Nikt nie czeka, a konflikt wychodzi przy zapisie jako zero wierszy. Pokaż wtedy świeże dane obok tego, co ktoś wpisał, żeby nie musiał zaczynać od nowa. Drugi sposób na Olę i Marka to zapis tylko zmienionych pól:' },
    9: { t: '- Edycja profilu, zmiana hasła, zmiana statusu zamówienia.\n- Stan magazynu i saldo konta.\n- `@Version` w JPA: ta sama wersja wiersza, tylko pilnuje jej Hibernate.\n- Zmiana cen dla całej kategorii.\n- Rekrutacja: „co to jest lost update?” i „blokada optymistyczna czy pesymistyczna?”.' },
    10: { t: '- Brak `WHERE` zmienia całą tabelę.\n- Zero zmienionych wierszy przechodzi bez śladu.\n- `SET x = (SELECT …)` bez trafienia wpisze `NULL`.\n- `NULL + 5` to dalej `NULL`, więc licznik bez wartości startowej stoi w miejscu.\n- Po prawej stronie `SET` widać stare wartości, także tuż po zmianie tej samej kolumny.\n- Wiersz pasował, więc MySQL i inne bazy mogą różnie liczyć „bez zmian”.\n- Dwie transakcje zmieniające te same wiersze w innej kolejności się zakleszczą.' },
    11: { t: 'Między odczytem a zapisem ktoś kupił ostatnią sztukę. Każda z osób osobno zrobiła wszystko dobrze, a sklep sprzedał towar, którego nie ma. Transakcja w tym kodzie sama nie pomoże, bo zwykły odczyt nikogo nie zatrzymuje:' },
    12: { t: 'Druga osoba poczeka chwilę i dostanie zero. Baza blokuje zmieniany wiersz, a po zwolnieniu sprawdza warunek na nowym stanie. Warunek `CHECK (sztuk >= 0)` w tabeli zostaw jako ostatnią obronę przed innym programem:' },
    13: { t: '- Licznik, saldo, stan: działanie w SQL, `n = n + ?`.\n- Przejście statusu: stary status w `WHERE`.\n- Formularz edytowany przez ludzi: wersja wiersza.\n- Długie obliczenie na kilku wierszach: `SELECT … FOR UPDATE` w krótkiej transakcji.\n- Milion wierszy: porcje i `commit()` po każdej.\n\nWersja najlepiej działa przy rzadkich konfliktach. Gdy wszyscy zmieniają ten sam wiersz, większość prób trzeba powtarzać i lepsze jest działanie w SQL.\n\nPrzelew to dwa `UPDATE` w jednej transakcji. Konta zmieniaj zawsze w tej samej kolejności, np. od mniejszego numeru, a po kodzie 40001 cofnij i powtórz całość.' },
    14: { t: 'Po każdym `UPDATE` sprawdź liczbę wierszy. Zasady wpisuj do `WHERE`, a liczenie do `SET`, żeby nikt nie zdążył wejść pomiędzy. Tam, gdzie dane poprawia człowiek, dodaj wersję wiersza. Masową zmianę najpierw policz przez `SELECT`, uruchom w transakcji i zatwierdź dopiero wtedy, gdy liczba wierszy się zgadza.' },
  },
  o: {
    1: { B: 'true, gdy coś się zmieniło', C: 'Nową wartość kolumny' },
    2: { A: 'Błąd w składni polecenia', B: 'Wiersz 99 miał już taką wartość', C: 'Wiersz jest zablokowany' },
    3: { A: 'Tak, brak wyjątku to sukces', B: 'Tak, jeśli wywołano commit()' },
    4: { B: 'Wyjątek przy następnym zapytaniu', C: 'Pustą stronę', D: 'Komunikat o konflikcie wersji' },
    5: { C: 'SET telefon, adres = ?, ?' },
    6: { B: 'Pierwszy znaleziony', C: 'Żadnego, bo brakuje klucza' },
    8: { A: 'Loginy zamienią się miejscami', C: 'Stary właściciel dostanie NULL' },
    10: { A: 'Zajmuje mniej miejsca w bazie', B: 'Nie wymaga commit()', C: 'Zadziała też dla NULL' },
    28: { A: 'Bo nie używa transakcji', B: 'Bo konflikt nigdy się nie zdarza', D: 'Bo baza sama łączy obie zmiany' },
    29: { A: 'FOR UPDATE działa tylko przy odczycie', C: 'Formularz nie wyśle wtedy danych', D: 'Blokada znika po każdym SELECT' },
    30: { A: 'Nadpisze dane', B: 'Połączy obie zmiany' },
    31: { B: 'Tak, jest zawsze dokładniejsza', C: 'Nie, dat nie da się porównać w WHERE', D: 'Tylko przy włączonym autocommit' },
    33: { A: 'Osobnej tabeli na anulowane', B: 'Klucza obcego', D: 'Indeksu na statusie' },
    34: { A: 'Ponowne uruchomienie programu', C: 'Większa pula', D: 'Autocommit po każdym UPDATE' },
    35: { A: 'Baza odrzuci liczbę ujemną', B: 'setBigDecimal rzuci wyjątek', C: 'Zmieni się zero wierszy' },
    36: { A: 'commit(), nadawca i tak zapłacił', C: 'Powtórzyć drugi UPDATE', D: 'Dodać konto odbiorcy z saldem 0' },
    37: { A: 'Kwota policzy się podwójnie', B: 'Oba zwrócą 0 wierszy', C: 'Saldo spadnie poniżej zera' },
    38: { A: 'Dłuższy limit czasu', C: 'Większa pula połączeń', D: 'Osobne połączenie dla każdego konta' },
    39: { A: 'Zgłosić awarię bazy', B: 'Powtórzyć tylko ostatni UPDATE', C: 'Wywołać commit() mimo błędu' },
    40: { A: 'Bo numery wersji zaczynają się od nowa', B: 'Bo sterownik zamknął zapytania', D: 'Bo ostatni UPDATE już się zapisał' },
    41: { A: 'Drugi UPDATE z WHERE', C: 'commit() i poprawki', D: 'Zamknąć połączenie i zacząć od nowa' },
    42: { A: 'COUNT(*) całej tabeli', C: 'UPDATE z LIMIT 1', D: 'commit() poprzedniej pracy' },
    43: { A: 'Ustawić setMaxRows(1)', B: 'Sprawdzić, czy nie było wyjątku', C: 'Dodać LIMIT 1 do SELECT' },
    44: { A: 'Jednym UPDATE w środku dnia', C: 'Po jednym wierszu z autocommit', D: 'Usunąć wiersze i dodać poprawione' },
    45: { A: 'Zapamiętany OFFSET', C: 'Dłuższa transakcja', D: 'Uruchomienie wszystkiego od początku' },
    46: { A: 'punkty = 10', C: 'punkty + 0 + 10', D: 'punkty = punkty + 10 AND punkty = 0' },
    48: { A: 'Zapisywać, odczyt będzie szybszy', C: 'Zapisywać i liczyć, dla porównania', D: 'Liczyć raz, przy zakładaniu konta' },
    49: { A: 'SELECT wolnego i UPDATE po nr', B: 'Czekać losową chwilę', C: 'Brać zadania od końca listy' },
    51: { A: 'W przeglądarce, przed wysłaniem' },
    52: { A: 'Tak, inaczej miejsca zostaną zajęte', B: 'Tak, z wyzwalaczem w bazie', D: 'Nie, commit() zwolni je po czasie' },
    53: { A: 'Java nie zna aktualnego czasu', B: 'SQL ukryje liczbę prób', D: 'Licznik w Javie nie zadziała w transakcji' },
    54: { A: 'Z logu z zapytaniami bez wartości', B: 'Z tabeli produktów', C: 'Z numeru wersji wiersza' },
    56: { A: 'Zapisywać w osobnym wątku', B: 'Większa pula połączeń', C: 'Dodać indeks na tej kolumnie' },
    57: { C: 'Licznik trzeba liczyć przez COUNT(*)' },
    58: { A: 'Całą tabelę', B: 'Żadnego, LIKE nie blokuje', C: 'Wszystkie przeczytane' },
    59: { A: 'UPDATE zmienił 0 wierszy bez wyjątku', B: 'Czytający zawsze widzi stan z rana', D: 'Druga aplikacja ma inny sterownik' },
    60: { A: 'Wszystkie', B: 'Te z pustym id' },
    61: { A: 'setDouble(1, 1.07)', B: 'setInt(1, 107)', C: 'setString(1, "7%")' },
    62: { D: '90' },
    63: { B: 'Uruchamiać go w transakcji', C: 'Sprawdzać liczbę zmienionych wierszy', D: 'Podzielić podwyżkę na porcje' },
    64: { A: 'Nic, zmieni tylko pasujące' },
    65: { A: 'Weźmie pierwszy', B: 'Weźmie większy', C: 'Wpisze NULL' },
    67: { A: 'Z formularza', C: 'Z adresu strony', D: 'Z ukrytego pola' },
    70: { B: 'Nic, liczy się tylko stan po UPDATE', C: 'UPDATE nie zmieni kolumny z indeksem', D: 'UNIQUE pozwala zmienić tylko jeden wiersz' },
    71: { A: 'Nie da się, zawsze jest konflikt', C: 'Zwiększyć poziom izolacji', D: 'Zapisywać zawsze cały formularz' },
    72: { A: 'Nigdy, wynik jest ten sam', C: 'Gdy obiekt ma mało pól', D: 'Gdy tabela ma klucz obcy' },
    73: { A: 'Konto istnieje', B: 'Nowy e-mail jest poprawny', C: 'Metoda zmienia jeden wiersz' },
    74: { B: 'Literówki w nazwie kolumny', C: 'Zamienionych parametrów', D: 'Zajętego e-maila' },
    75: { A: 'PUT', B: 'POST', C: 'GET' },
    76: { A: 'Nie, dane zmienią się dwa razy', B: 'Tylko gdy pierwsza próba dała błąd' },
    77: { B: 'Sprawdzać, ile minut minęło', C: 'Wyłączyć ponawianie w kliencie', D: 'Sprawdzać, czy punktów jest już więcej' },
    78: { D: 'getGeneratedKeys() bez żadnej flagi' },
    79: { A: 'Przeglądarka', B: 'DEFAULT CURRENT_TIMESTAMP', C: 'Osoba edytująca, ręcznie' },
    80: { A: 'Większa pula', C: 'Usunięcie klucza głównego', D: 'Dłuższy limit czasu' },
    81: { A: 'Druga zmiana rzuciła wyjątek', B: 'Druga zmiana czeka na commit()' },
    82: { A: 'Zwykły indeks na email', B: 'LIMIT 1 w UPDATE', D: 'PreparedStatement zamiast Statement' },
    83: { A: 'Szybszy, bo szuka po indeksie', B: 'Bez różnicy', C: 'Zablokowany do przebudowy' },
    84: { A: 'Bo długa zajmuje więcej SQL', B: 'Bo po minucie sama się zatwierdza', D: 'Bo krótka nie zakłada blokad' },
    85: { B: 'Nic, transakcja musi objąć wszystko', C: 'UPDATE powinien być po płatności', D: 'Brakuje drugiego UPDATE' },
    87: { A: 'Po komunikacie wyjątku', B: 'Po wartości -1', D: 'Nie da się, oba dają zero' },
    88: { A: 'Zły typ parametru', B: 'Włączony autocommit', C: 'Trwającą drugą transakcję' },
    89: { A: 'void, bo jest najkrótsza', B: 'Zwraca otwarte Connection', D: 'Zwraca liczbę, bez opisu' },
    93: { B: 'UPDATE liczy tylko wiersze z nową wartością', D: 'UPDATE po kluczu może zmienić kilka wierszy' },
    94: { B: 'BEGIN, UPDATE, commit, SELECT' },
    95: { A: 'if w Javie przed UPDATE', B: 'Test jednostkowy', D: 'Kolumna typu INT' },
    96: { B: 'Tak, blokada działa w całej aplikacji', C: 'Tak, jeśli metoda jest static', D: 'Tak, jeśli serwery mają wspólną pulę' },
    97: { A: 'Brakuje commit()', C: 'saldo powinno być tekstem', D: 'Nic, saldo pochodzi z bazy' },
    98: { B: 'Zapis bez warunku', C: 'Dłuższy limit czasu', D: 'synchronized wokół metody' },
    100: { B: 'Odczytaj, policz w Javie, zapisz' },
  },
  w: {
    1: 'To jedyny znak, czy polecenie w ogóle coś trafiło. Samych wierszy ani nowych wartości nie dostaniesz: po nie potrzebny jest osobny SELECT.',
    2: 'Dla bazy to zwykła sytuacja, więc wyjątku nie będzie. Gdyby wiersz miał już taką wartość, wynik byłby 1. Zareagować musi program.',
    3: 'Brak wyjątku znaczy tylko, że polecenie było poprawne i nie złamało zasad tabeli. Literówka w numerze też przejdzie bez błędu, tylko z wynikiem 0.',
    4: 'Taki błąd wychodzi po tygodniach i trudno go odtworzyć, bo w logu nie ma żadnego śladu. Wystarczy jeden if po każdym zapisie.',
    5: 'Przecinek. AND w tym miejscu tworzy jedno wyrażenie logiczne: H2 zgłosił błąd typów, a MySQL wpisałby do telefonu 0 albo 1.',
    6: 'Każdy pasujący. Przy zmianie jednego wiersza używaj klucza. Baza nie wymaga numeru i nie ostrzeże, że warunek obejmuje pół sklepu.',
    7: 'Liczą wiersze pasujące. Zero dostaniesz, gdy dodasz do WHERE: cena <> 5. Dzięki temu 0 zawsze znaczy „nie trafiono”, a nie „bez zmian”.',
    8: 'Obsłuż go jak przy INSERT: „ten login jest zajęty”. UNIQUE pilnuje także zmian. Stary właściciel zostaje przy swoim loginie, a twój wiersz się nie zmienia.',
    9: 'Po prawej stronie jest wartość sprzed zmiany, osobna dla każdego wiersza. Cena 10 zmieni się w 11, a 20 w 22, i wszystko w jednym poleceniu.',
    10: 'Baza blokuje wiersz na czas zmiany, więc druga osoba liczy od nowej wartości. Z NULL i tak nic nie wyjdzie, a commit() potrzebny jest jak zawsze.',
    11: 'Bez WHERE zmieniają się wszystkie wiersze, bez pytania o zgodę. Trójka zamiast jedynki to sygnał, żeby od razu zrobić rollback().',
    12: 'Nie ma produktu 7, a baza nie uważa tego za błąd. Polecenie było poprawne, tylko nie miało czego zmienić.',
    13: 'Prawa strona liczy ze starej ceny: 4 + 2. Sama dwójka wyszłaby przy cena = 2. Znak = w SET to przypisanie, a nie porównanie.',
    14: 'NULL + 5 to dalej NULL: do nieznanej liczby dodajesz pięć i dalej jej nie znasz. Pomoże COALESCE(sztuk, 0) + 5. Wynik UPDATE to 1, więc nic nie ostrzega.',
    15: 'Ser ma 0 sztuk, więc wyszłoby -1. CHECK to ostatnia obrona. Klientowi lepiej powiedzieć to wcześniej, warunkiem w WHERE i wynikiem 0.',
    16: 'Ser ma 0 sztuk, warunek nie pasuje i nic się nie zmienia. Zero czytasz jako „brak towaru”. Do CHECK nawet nie doszło, więc wyjątku nie ma.',
    17: 'Mleko i ser mają sztuk różne od 5. NULL <> 5 nie jest prawdą, więc chleb odpada, choć pięciu sztuk na pewno nie ma wpisanych.',
    18: 'Obie strony widzą stare wartości, więc kolumny zamieniły się miejscami bez zmiennej pomocniczej. W Javie dwa takie przypisania zgubiłyby jedną z liczb.',
    19: 'Nazwa „ser” jest zajęta przez produkt 2. Mleko zostaje mlekiem, bo nieudane polecenie niczego nie zmienia. Kod to 23505.',
    20: 'Podzapytanie nic nie znalazło, więc dało NULL i skasowało cenę mleka. Wynik UPDATE to 1, czyli „sukces”. Pomoże WHERE EXISTS albo NOT NULL na cenie.',
    21: 'rollback() przywrócił cenę sprzed zmiany. Działa to tylko przy wyłączonym autocommit: przy włączonym zmiana zapisałaby się od razu.',
    22: 'Szuka produktu o numerze 9, a ustawiłby cenę 1. Dwie liczby łatwo pomylić. Gdyby produkt 9 istniał, straciłby cenę, a wynik 1 wyglądałby dobrze.',
    23: 'Suma cen liczy tylko mleko 4 i ser 20, bo chleb ma teraz NULL. SUM pomija braki, więc całość nie zamienia się w NULL.',
    24: 'CASE daje 20 tylko produktowi 1, a pozostałym zostawia ich cenę. Bez ELSE dostałyby NULL. Polecenie dotknęło wszystkich trzech wierszy.',
    25: 'Formularz Marka wysyła też stary telefon, którego Marek nawet nie dotknął. Baza widzi dwa poprawne polecenia po kolei, więc nie ma czego zgłosić.',
    26: 'Druga osoba dostaje 0 wierszy i komunikat, że dane są już inne. Nikt na nikogo nie czeka: wiersz jest zajęty tylko przez chwilę zapisu.',
    27: 'W API to 409 Conflict albo 412, gdy używasz nagłówka If-Match. Nie wyrzucaj tego, co ktoś wpisał: pokaż jego dane obok nowych.',
    28: 'Pesymistyczna, czyli FOR UPDATE, blokuje od razu i każe innym czekać. Konflikty się zdarzają, tylko sprawdza się je dopiero przy zapisie, i nikt ich sam nie łączy.',
    29: 'Połączenie z puli też byłoby zajęte. Do ludzi pasuje wersja. Ktoś otworzy formularz, pójdzie na obiad i zatrzyma pół firmy.',
    30: 'Pod spodem jest WHERE version = ? i sprawdzenie, czy zmieniono jeden wiersz. Łączenie zmian zostaje twojej aplikacji: wczytaj świeże dane i zdecyduj.',
    31: 'Liczba rośnie o jeden i nie zależy od dokładności zegara. Bazy zaokrąglają ułamki sekund, więc data z Javy może się też różnić od tej odczytanej.',
    32: 'Druga czeka na pierwszą, a potem baza sprawdza warunek na nowym stanie. Sprawdziliśmy to na H2: jedna dostała 1, druga 0, bez wyjątku.',
    33: 'WHERE nr = ? AND status = \'oplacone\' nie puściłoby anulowanego. Osobne sprawdzenie przed UPDATE zostawia chwilę, w której klient zdąży anulować.',
    34: 'Bez commit() baza cofnie pierwszy krok, gdy tylko połączenie się zerwie. Przy autocommit pieniądze zniknęłyby z A i nigdzie nie dotarły.',
    35: 'saldo - (-100) to dodawanie. Kwotę sprawdź, zanim ruszy transakcja. Liczba ujemna jest poprawna dla bazy i dla sterownika, więc nikt inny nie zaprotestuje.',
    36: 'Nie ma takiego odbiorcy, więc pieniądze by zniknęły. Ponowienie drugiego UPDATE znów da 0. To dobry przykład, po co sprawdzać liczbę w środku transakcji.',
    37: 'Każda transakcja trzyma jeden wiersz i chce drugiego. Baza przerwie jedną z nich: w naszej próbie H2 zrobił to po 18 ms, z kodem 40001.',
    38: 'Np. od mniejszego numeru. Wtedy jedna osoba po prostu poczeka. Dłuższy limit nic nie da, bo w kółku nikt nie ustąpi, choćby czekał godzinę.',
    39: 'To zwykły skutek wielu osób naraz. Powtórz kilka razy z krótką przerwą. commit() po takim błędzie zapisałby najwyżej kawałek pracy albo nic.',
    40: 'Odczytane wcześniej dane też mogły się zmienić, więc odczyt również trzeba powtórzyć. Sam ostatni UPDATE zapisałby połowę przelewu.',
    41: 'Dlatego ręczne zmiany zaczynaj od BEGIN i sprawdzaj liczbę wierszy. Drugi UPDATE nie zna starych wartości, więc nie ma ich skąd wziąć.',
    42: 'Zobaczysz, które wiersze i ile ich trafi. Potem liczba z UPDATE ma być taka sama. COUNT całej tabeli mówi tylko, ile możesz zepsuć.',
    43: 'Limit zmian to tani bezpiecznik dla narzędzi i skryptów. setMaxRows dotyczy odczytu i UPDATE nie zatrzyma, a wyjątku przy 300 wierszach nie będzie.',
    44: 'Jeden wielki UPDATE trzyma blokady i zmusza innych do czekania. Po jednym wierszu będzie bezpiecznie, ale milion zatwierdzeń zajmie godziny.',
    45: 'Np. WHERE nowa_kolumna IS NULL: zrobione porcje już tego warunku nie spełniają, więc zostaną same brakujące. OFFSET przesunąłby się razem ze zmianami.',
    46: 'NULL + 10 to nadal NULL. COALESCE zamienia brak na 0 przed dodaniem. Na stałe pomoże kolumna NOT NULL DEFAULT 0. Samo punkty = 10 skasowałoby wynik innym.',
    47: 'Po prawej widać stare wartości: sprawdziliśmy to w H2. MySQL jest wyjątkiem i czyta od lewej do prawej. Pewniej napisać CASE WHEN punkty + 20 >= 100.',
    48: 'Dwie kolumny, które mają się zgadzać, kiedyś przestaną: wystarczy jeden skrypt, który zmieni tylko punkty. Zapisuj dopiero, gdy liczenie naprawdę boli.',
    49: 'Wynik 1 to Twoje zadanie, 0 to „ktoś był szybszy”. SELECT i UPDATE osobno zostawiają okienko, w którym dwie osoby widzą to samo wolne zadanie.',
    50: 'Wielu pracowników bierze z kolejki różne zadania bez czekania na siebie. W naszej próbie pierwsze zadanie było zajęte i zapytanie od razu oddało drugie.',
    51: 'Osobne sprawdzenie zostawia okienko, w którym link zadziała dwa razy. Wynik 1 znaczy „ten jeden raz był twój”, a 0 „zużyty, przeterminowany albo obcy”.',
    52: 'Kolejna osoba bierze miejsce, gdy do_kiedy już minęło. Sprzątanie można zrobić raz dziennie, dla porządku: poprawność od niego nie zależy.',
    53: 'Odczyt i zapis z Javy przepuściłby dziesiątki równoczesnych prób, bo wszystkie zobaczyłyby zero. Atakujący wysyła je właśnie naraz.',
    54: 'Stara i nowa wartość, osoba i chwila, w tej samej transakcji. Tabela produktów zna tylko dzisiejszą cenę, a wersja mówi, ile było zmian, ale nie jakich.',
    55: 'Jeśli ktoś ustawił już 30, cofnięcie nie zniszczy tej zmiany i dostaniesz 0 wierszy. Odejmowanie dwójki dałoby wtedy 28, czyli cenę, której nikt nie chciał.',
    56: 'Warunek na czas w WHERE i prawie wszystkie zapisy znikają. Indeks tylko dołoży pracy, a osobny wątek wyśle do bazy dokładnie tyle samo poleceń.',
    57: 'Zbieraj w pamięci lub kolejce i dopisuj paczką, np. co kilka sekund. Sam wynik byłby poprawny, bo n = n + 1 nic nie gubi, tylko robi się kolejka.',
    58: 'Czytać dalej można. Inni piszący te same wiersze poczekają. Przeszukać trzeba całą tabelę, ale przeczytanie wiersza go nie blokuje.',
    59: 'Albo druga aplikacja trzyma dane w pamięci podręcznej. Najpierw sprawdź jednak liczbę wierszy: jeśli było 1, zmiana czeka na zatwierdzenie.',
    60: 'Porównanie z NULL nie jest prawdą. Szczęście, że nie zmieniło wszystkiego. Puste wartości znajdzie tylko IS NULL, a klucz główny i tak pusty nie bywa.',
    61: 'I ROUND(…, 2) w SQL, żeby wiadomo było, kto zaokrągla. double trzyma 1,07 w przybliżeniu, a przy tysiącach cen gdzieś wypadnie grosz różnicy.',
    62: '110 × 0,9 = 99. Obniżka liczy się od wyższej kwoty, więc zabiera więcej, niż podwyżka dodała. Żeby cofnąć zmianę, zapisz stare ceny.',
    63: 'Np. ustaw konkretną cenę zamiast mnożyć albo użyj migracji Flyway. Transakcja nie pomoże: dwa udane uruchomienia to dwie podwyżki.',
    64: 'Bez WHERE polecenie dotyka każdego produktu, a podzapytanie bez trafienia daje NULL. Dodaj WHERE EXISTS albo użyj MERGE.',
    65: 'Do jednej kolumny pasuje jedna wartość, a baza nie zgadnie, którą wybrać. Sprawdź, czemu są dwa: zwykle brakuje warunku albo UNIQUE w cenniku.',
    66: 'Dlatego kluczem jest zwykle numer, który nic nie znaczy i nigdy się nie zmienia. Zmianę we wszystkich tabelach zrobi dopiero ON UPDATE CASCADE.',
    67: 'Inaczej każdy zmieni cudzy profil, wpisując inny numer. Ukryte pole ukrywa tylko przed wzrokiem: w narzędziach przeglądarki poprawia się je w chwilę.',
    68: 'Trzy schodzą o jeden, a jeden wskakuje na górę. Zamiana samych 2 i 5 przeniosłaby też drugie zadanie na sam dół tej grupy.',
    69: 'Pierwszy z dwóch osobnych UPDATE zatarłby wartość potrzebną drugiemu. Jedno polecenie czyta stare wartości obu wierszy i dopiero potem zapisuje.',
    70: 'Tak bywa w PostgreSQL. Pomaga DEFERRABLE, czyli sprawdzenie na końcu. H2 w naszej próbie przesunął trzy pozycje bez kłopotu, więc test w H2 tego nie pokaże.',
    71: 'Każdy UPDATE dotyka wtedy innej kolumny. Hibernate ma do tego @DynamicUpdate. Uważaj na pola zależne od siebie, np. miasto i kod pocztowy.',
    72: 'Nadpisujesz też to, czego nikt nie chciał zmieniać. Im starszy odczyt, tym większa szansa, że ktoś w międzyczasie coś poprawił.',
    73: 'Sprawdź też, że inne konta zostały nietknięte. Bez tego testu nikt nie zauważy, że metoda milczy, gdy trafia w pustkę.',
    74: 'Przy jednym wierszu „zmień wszystkie” i „zmień ten” wyglądają tak samo. Dodaj drugie konto i sprawdź, że się nie zmieniło.',
    75: 'PUT oznacza podmianę całości: brakujące pola też coś znaczą. W PATCH pole nieobecne to „nie ruszaj”, a pole z null to „wyczyść”.',
    76: 'SET status = ? daje to samo, ile razy to wyślesz. SET n = n + 1 już nie. Dlatego klient może po zerwanej sieci spokojnie ponowić PUT.',
    77: 'UNIQUE na kluczu zatrzyma powtórkę razem z dodaniem punktów. Większa liczba punktów niczego nie dowodzi: mogły przyjść z innego zamówienia.',
    78: 'Uruchamiasz przez executeQuery() i czytasz jak SELECT. H2 tego zapisu nie zna: tam to samo daje SELECT … FROM FINAL TABLE (UPDATE …).',
    79: 'DEFAULT działa tylko przy INSERT, przy UPDATE nic nie robi. Data z przeglądarki zależy od zegara klienta, a ten bywa ustawiony dowolnie.',
    80: 'Większość czasu to podróże i osobne zatwierdzenia. Nawet w H2 bez sieci 20 000 osobnych UPDATE trwało 182 ms, a jeden wspólny 55 ms.',
    81: 'Kolejność wyników jest taka jak kolejność addBatch(). Błąd dałby BatchUpdateException, a nie zero. Tak wygląda literówka w jednym numerze.',
    82: 'UPDATE najpierw musi znaleźć wiersz, więc indeks działa jak przy SELECT. Zwykły indeks na email nie pomoże, bo LOWER zasłania kolumnę.',
    83: 'Trzeba poprawić też wpis w indeksie. Szukanie wiersza może przyspieszyć indeks na kolumnie z WHERE, ale nie ten na zmienianej.',
    84: 'Nie wołaj w środku cudzych serwerów i nie czekaj na człowieka. Krótka też blokuje, tylko nikt tego nie zauważa. Sama z siebie żadna się nie zatwierdzi.',
    85: 'Zapisz „czeka na płatność”, zatwierdź i zadzwoń do banku poza transakcją. Przy dziesięciu takich klientach pula jest pusta i staje cały sklep.',
    86: 'Klucz główny się nie powtarza, więc pasuje najwyżej jeden wiersz. Inne kolumny mogą mieć tę samą wartość wiele razy.',
    87: 'Płacisz drugim zapytaniem tylko wtedy, gdy coś poszło nie tak. Wyjątku nie ma, bo oba przypadki są dla bazy poprawne, a -1 z executeUpdate() nie przychodzi.',
    88: 'Prawdziwy klucz nie da więcej niż jednego wiersza. Zrób rollback i sprawdź warunek oraz definicję tabeli. Tak bywa po imporcie bez PRIMARY KEY.',
    89: 'O zwróconej liczbie łatwo zapomnieć, o wyjątku nie. Zwracanie Connection zostawia z kolei pytanie, kto je zamknie.',
    90: 'Dwie osoby czytają to samo, a wygrywa ta, która zapisze później. Podaj też obronę: działanie w SQL, wersja albo FOR UPDATE.',
    91: 'Podaj przykład: formularz klienta i ostatnie miejsce w samolocie. Przy częstych konfliktach wersja męczy: u nas na 2000 zmian wypadło prawie 6000 powtórek.',
    92: 'synchronized działa w jednym programie, a serwerów bywa kilka. W naszej próbie odczyt i zapis z Javy zgubił ponad 1600 z 2000 dodań.',
    93: 'Brak pasujących wierszy to dla bazy zwykły wynik 0, a nie błąd. Dlatego liczbę trzeba sprawdzić w if. Liczą się pasujące, także bez zmiany wartości.',
    94: 'Gdy liczba się nie zgadza, zostaje jeszcze rollback. SELECT po commit() pokaże szkodę wtedy, gdy nie można jej już cofnąć.',
    95: 'Warunek w tabeli działa dla każdego programu i skryptu. if w Javie ominie ten, kto poprawia dane w konsoli, a INT przyjmuje liczby ujemne.',
    96: 'Wspólna jest dopiero baza, więc ona musi pilnować. static zmienia tylko obiekt blokady, ale nadal w pamięci jednego programu.',
    97: 'Napisz saldo = saldo - ? albo dodaj warunek na wersję. To, że liczba pochodzi z bazy, nie wystarczy: minutę temu mogła być prawdziwa.',
    98: 'Gdy zapis zwróci 0, odczytujesz od nowa i liczysz jeszcze raz. synchronized nie zobaczy drugiego serwera. Ustal też, po ilu próbach się poddać.',
    99: 'Każda liczy od wartości zostawionej przez poprzednią: 6, 7, 8. Przy odczycie na zapas i zapisie z Javy mogłoby zostać 6.',
    100: 'Dzięki temu nie ma przerwy, w którą ktoś mógłby wejść. Brak wyjątku mówi tylko, że polecenie było poprawne, a zapis całego obiektu cofa cudze poprawki.',
  },
};

module.exports.nowe = [
  { po: 8, h: 'Prześledź to sam: telefon, który wrócił do starego', t: 'Odtwarzamy historię Oli i Marka. Oboje otworzyli kartę klienta z telefonem 600 i adresem „Lipowa 1”. Ola zmienia telefon, Marek adres.\n\n1. **Zapis całego formularza.** Marek odsyła też telefon, który widział rano. Praca Oli znika. Oba zapisy zgłosiły „1 wiersz”, czyli sukces.\n2. **Zapis tylko zmienionych pól.** Każde z nich rusza swoją kolumnę i nikt nikomu nie szkodzi. To nie wystarczy, gdy oboje zmienią telefon.\n3. **Wersja wiersza.** Ola zapisuje pierwsza i wersja rośnie do 2. Marek wysyła wersję 1 i dostaje zero. Program pokazuje mu świeże dane.\n4. **Marek poprawia jeszcze raz**, już z wersją 2. Teraz w bazie jest i nowy telefon, i nowy adres.\n\nZauważ, że w punkcie pierwszym nie ma żadnego błędu w pojedynczym zapytaniu. Błąd widać dopiero, gdy ułożysz oba programy obok siebie.', k: String.raw`import java.sql.*;

static int zmien(Connection c, String sql, Object... wartosci) throws SQLException {
    try (PreparedStatement p = c.prepareStatement(sql)) {
        for (int i = 0; i < wartosci.length; i++) p.setObject(i + 1, wartosci[i]);
        return p.executeUpdate();
    }
}

static String karta(Connection c) throws SQLException {
    try (Statement s = c.createStatement(); ResultSet r = s.executeQuery("SELECT telefon, adres, wersja FROM klienci")) {
        r.next();
        return r.getString(1) + ", " + r.getString(2) + ", wersja " + r.getInt(3);
    }
}

static void odNowa(Connection c) throws SQLException {
    zmien(c, "UPDATE klienci SET telefon = '600', adres = 'Lipowa 1', wersja = 1");
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:")) {
    zmien(c, "CREATE TABLE klienci (id INT PRIMARY KEY, telefon VARCHAR(12), adres VARCHAR(20), wersja INT)");
    zmien(c, "INSERT INTO klienci VALUES (1, '600', 'Lipowa 1', 1)");

    String calosc = "UPDATE klienci SET telefon = ?, adres = ? WHERE id = 1";
    int ola = zmien(c, calosc, "700", "Lipowa 1"), marek = zmien(c, calosc, "600", "Polna 5");
    System.out.println("cały formularz: Ola " + ola + ", Marek " + marek + " -> " + karta(c));

    odNowa(c);
    zmien(c, "UPDATE klienci SET telefon = ? WHERE id = 1", "700");
    zmien(c, "UPDATE klienci SET adres = ? WHERE id = 1", "Polna 5");
    System.out.println("tylko zmienione: " + karta(c));

    odNowa(c);
    String zWersja = "UPDATE klienci SET telefon = ?, adres = ?, wersja = wersja + 1 WHERE id = 1 AND wersja = ?";
    ola = zmien(c, zWersja, "700", "Lipowa 1", 1);
    marek = zmien(c, zWersja, "600", "Polna 5", 1);
    System.out.println("z wersją: Ola " + ola + ", Marek " + marek + " -> " + karta(c));
    marek = zmien(c, zWersja, "700", "Polna 5", 2);              // po obejrzeniu świeżych danych
    System.out.println("Marek ponownie: " + marek + " -> " + karta(c));
}
// cały formularz: Ola 1, Marek 1 -> 600, Polna 5, wersja 1
// tylko zmienione: 700, Polna 5, wersja 1
// z wersją: Ola 1, Marek 0 -> 700, Lipowa 1, wersja 2
// Marek ponownie: 1 -> 700, Polna 5, wersja 3`,
    grafika: { plik: 't-przejscia', svg: ['tabele', { title: 'Które przejście wolno zrobić', alt: 'Tabela przejść między statusami zamówienia. Z nowe można przejść do opłacone i anulowane. Z opłacone do wysłane i anulowane. Z wysłane tylko do doręczone. Z anulowane nigdzie.', note: 'Stary status w WHERE pilnuje tej tabeli w bazie.', tables: [{ name: 'Status zamówienia', cols: ['z / do', 'oplacone', 'wyslane', 'doreczone', 'anulowane'], rows: [['nowe', 'tak', 'nie', 'nie', 'tak'], ['oplacone', '-', 'tak', 'nie', 'tak'], ['wyslane', 'nie', '-', 'tak', 'nie'], ['anulowane', 'nie', 'nie', 'nie', '-']], cell: { '0,1': 'ok', '0,4': 'ok', '1,2': 'ok', '1,4': 'ok', '2,3': 'ok', '0,2': 'no', '0,3': 'no', '1,3': 'no', '2,1': 'no', '2,4': 'no', '3,1': 'no', '3,2': 'no', '3,3': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: droga zamówienia', t: 'Zamówienie przechodzi przez statusy z rysunku wyżej. Program pilnuje przejść w bazie i mówi człowiekowi, dlaczego się nie udało.\n\n1. **`Status`** zna swoje dozwolone „skąd”. Reguły są w jednym miejscu.\n2. **`UPDATE … WHERE status IN (…)`** sprawdza i zmienia naraz. Nikt nie wejdzie pomiędzy.\n3. **Zero wierszy** ma dwa znaczenia: nie ma takiego zamówienia albo ma inny status. Dopiero teraz, po fakcie, pytamy które. To pytanie służy tylko do komunikatu, więc nie szkodzi, że stan mógł się zmienić.\n4. **Dziesięć osób** próbuje naraz anulować i wysłać to samo opłacone zamówienie. Udaje się dokładnie jednej operacji.\n5. **Dziennik** zapisuje się w tej samej transakcji co zmiana. Nie powstanie więc wpis o czymś, czego nie było.', k: String.raw`import java.sql.*;

static final String ADRES = "jdbc:h2:mem:droga;DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=20000";

enum Status {
    OPLACONE("NOWE"), WYSLANE("OPLACONE"), DORECZONE("WYSLANE"), ANULOWANE("NOWE", "OPLACONE");
    final List<String> skad;
    Status(String... skad) { this.skad = List.of(skad); }
}

static String przejdz(int nr, Status nowy) throws SQLException {
    try (Connection c = DriverManager.getConnection(ADRES)) {
        c.setAutoCommit(false);
        String znaki = String.join(", ", Collections.nCopies(nowy.skad.size(), "?"));
        try (PreparedStatement p = c.prepareStatement("UPDATE zamowienia SET status = ? WHERE nr = ? AND status IN (" + znaki + ")")) {
            p.setString(1, nowy.name());
            p.setInt(2, nr);
            for (int i = 0; i < nowy.skad.size(); i++) p.setString(i + 3, nowy.skad.get(i));
            if (p.executeUpdate() == 1) {
                try (PreparedStatement d = c.prepareStatement("INSERT INTO dziennik VALUES (?, ?)")) {
                    d.setInt(1, nr);
                    d.setString(2, nowy.name());
                    d.executeUpdate();
                }
                c.commit();
                return "zmienione";
            }
        }
        c.rollback();
        try (PreparedStatement p = c.prepareStatement("SELECT status FROM zamowienia WHERE nr = ?")) {
            p.setInt(1, nr);
            try (ResultSet r = p.executeQuery()) {
                return r.next() ? "nie wolno, jest " + r.getString(1) : "nie ma takiego zamówienia";
            }
        }
    }
}

try (Connection c = DriverManager.getConnection(ADRES); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE zamowienia (nr INT PRIMARY KEY, status VARCHAR(12) NOT NULL)");
    s.execute("CREATE TABLE dziennik (nr INT, status VARCHAR(12))");
    s.execute("INSERT INTO zamowienia VALUES (1, 'NOWE'), (2, 'OPLACONE')");
    System.out.println("wyślij 1:  " + przejdz(1, Status.WYSLANE));
    System.out.println("opłać 1:   " + przejdz(1, Status.OPLACONE));
    System.out.println("opłać 1:   " + przejdz(1, Status.OPLACONE));
    System.out.println("wyślij 1:  " + przejdz(1, Status.WYSLANE));
    System.out.println("anuluj 1:  " + przejdz(1, Status.ANULOWANE));
    System.out.println("opłać 99:  " + przejdz(99, Status.OPLACONE));

    int udane = 0;
    try (ExecutorService pula = Executors.newFixedThreadPool(10)) {
        List<Callable<String>> proby = new ArrayList<>();
        for (int i = 0; i < 10; i++) {
            Status cel = i % 2 == 0 ? Status.ANULOWANE : Status.WYSLANE;
            proby.add(() -> przejdz(2, cel));
        }
        for (Future<String> f : pula.invokeAll(proby)) if (f.get().equals("zmienione")) udane++;
    }
    try (ResultSet r = s.executeQuery("SELECT COUNT(*) FROM dziennik WHERE nr = 2")) {
        r.next();
        System.out.println("dziesięć prób na 2: udane " + udane + ", wpisy w dzienniku " + r.getInt(1));
    }
}
// wyślij 1:  nie wolno, jest NOWE
// opłać 1:   zmienione
// opłać 1:   nie wolno, jest OPLACONE
// wyślij 1:  zmienione
// anuluj 1:  nie wolno, jest WYSLANE
// opłać 99:  nie ma takiego zamówienia
// dziesięć prób na 2: udane 1, wpisy w dzienniku 1` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **„Zapisano”, a dane stare.** Zero zmienionych wierszy, którego nikt nie sprawdził.\n- **Moja zmiana zniknęła bez błędu.** Ktoś zapisał cały formularz ze starymi polami. Dodaj wersję.\n- **Zmieniły się wszystkie wiersze.** Brak `WHERE`, np. warunek został w niezaznaczonej części skryptu.\n- **Licznik pokazuje mniej kliknięć, niż było.** Odczyt i zapis z Javy zamiast `n = n + 1`.\n- **Licznik stoi w miejscu.** Startuje od `NULL`.\n- **Kolumna zrobiła się pusta.** Podzapytanie w `SET` niczego nie znalazło.\n- **Zmieniło się nie to konto.** Parametry w złej kolejności. `id` stoi na końcu.\n- **40001 przy przelewach.** Zakleszczenie. Zmieniaj konta zawsze w tej samej kolejności i ponawiaj.' },
];
