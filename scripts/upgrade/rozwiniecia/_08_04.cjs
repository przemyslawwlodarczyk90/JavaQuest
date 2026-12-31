// 08/04 typy danych: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Do pola „cena” ktoś wpisał „drogo”, a do pola „data” 30 lutego. Typ kolumny zatrzymuje takie bzdury na wejściu. Nauczysz się wybierać typy na pieniądze, daty, teksty i numery, a także omijać kilka cichych pułapek.\n\nPo tej lekcji będziesz umieć:\n\n- dobrać typ do tego, co zrobisz z wartością,\n- zapisać kwotę co do grosza,\n- zapytać o cały miesiąc bez gubienia ostatniego dnia,\n- połączyć typ w bazie z typem w Javie.' },
    2: { t: 'Typ kolumny ustala trzy rzeczy: jakie wartości przejdą, jak się sortują i co można z nimi liczyć. Liczba 9 jest mniejsza niż 10, ale tekst „9” stoi po „10”. Na ekranie wyglądają tak samo, a wynik jest inny.\n\nTyp nie sprawdza sensu. Kolumna `INT` odrzuci „drogo”, ale przyjmie cenę -5. Od tego są reguły `CHECK` z następnych lekcji.' },
    3: { t: 'W warsztacie śruby leżą w pudełku na śruby, a farba w puszce. Gdyby wszystko trafiło do jednego worka, nic by nie zginęło, ale szukanie trwałoby wieczność. Kolumna tekstowa „na wszystko” to taki worek. Wrzucisz do niej każdą rzecz, tylko potem niczego nie zsumujesz ani nie ułożysz.' },
    4: { t: 'Każdy typ kolumny ma swojego odpowiednika w Javie. Trzymaj się tych par: gdy po jednej stronie jest `BIGINT`, a po drugiej `int`, duża liczba się nie zmieści. Dla kolumn, które mogą być puste, użyj `Integer` i `Long`, bo zwykły `int` nie zna `null`:' },
    5: { t: 'Przy każdej kolumnie zadaj pytanie: co tu nigdy nie powinno się znaleźć? Kod kreskowy ma zawsze 13 znaków, więc `CHAR(13)`. Cena nie może mieć trzech miejsc po przecinku. Premiera to sam dzień, a utworzenie to konkretna chwila:' },
    6: { t: 'Daty przekazuj jako obiekty, a nie jako sklejony tekst. Sterownik sam zapisze je tak, jak lubi baza, i nie musisz zgadywać kolejności dnia i miesiąca. Kwotę twórz z tekstu, bo `double` już w chwili powstania jest niedokładny:' },
    7: { t: 'Najpierw zapytaj, co będziesz z tą wartością robić. Dodawać i mnożyć? Liczba. Układać w czasie? Data. Tylko pokazywać i porównywać? Tekst, nawet jeśli składa się z samych cyfr, jak telefon:' },
    8: { t: '`DOUBLE` zapisuje ułamki w systemie dwójkowym, a 0,1 nie ma w nim dokładnego zapisu. Podobnie jak 1/3 w zwykłym zapisie: gdzieś trzeba uciąć. Jeden błąd jest niewidoczny, ale przy tysiącach kwot suma różni się od faktury o grosz.\n\n`DECIMAL(10,2)` pamięta 10 cyfr, w tym 2 po przecinku. Alternatywa: grosze jako `BIGINT`. Obok kwoty zapisz walutę.' },
    11: { t: 'Każda z tych kolumn kiedyś zaboli. Zapis się uda, więc na początku nikt niczego nie zauważy. Kłopot przyjdzie z pierwszym raportem: kwoty się nie sumują, dat nie da się ułożyć, a „opłacone” ma cztery pisownie:' },
    12: { t: 'Baza odrzuci to, co nie pasuje. Zwróć uwagę na dwie rzeczy: kolumna `oplacono` mówi naraz „czy” i „kiedy”, a pytanie o maj kończy się przed 1 czerwca, dzięki czemu łapie też wieczór 31 maja:' },
    14: { t: '- `VARCHAR(n)` czy `TEXT`? W PostgreSQL działają równie szybko. Limit dodaj, gdy wynika z reguły.\n- Numer czy `UUID`? Numer jest krótki i czytelny. `UUID` powstanie bez pytania bazy i trudno go zgadnąć.\n- Zwykłe kolumny czy JSON? Jeśli po czymś szukasz lub to liczysz, zrób kolumnę.\n- `INT` czy `BIGINT` na numer wiersza? Przy zdarzeniach i logach od razu `BIGINT`.' },
    15: { t: 'Typ to pierwsza ochrona danych. Pieniądze: `DECIMAL`. Dzień: `DATE`. Chwila: `TIMESTAMP` ze strefą. Telefon i kod pocztowy: tekst. Zakres dat zapisuj jako „od włącznie, do wyłącznie”. W Javie używaj `BigDecimal`, `LocalDate` i `setObject()`.' },
  },
  o: {
    6: { A: 'Imię i nazwisko w jednym polu', C: 'Zaszyfrowane hasło' },
    8: { A: 'Mniejsze pliki kopii zapasowej', C: 'Szyfrowanie każdego pola' },
    30: { D: 'DECIMAL(9,0)' },
    34: { C: 'Drugi przechowuje tekst zamiast liczby' },
    35: { C: 'Baza przyjmuje daty tylko jako liczby', D: 'Sklejona data gubi godzinę' },
    38: { D: 'Baza po cichu utnie końcówkę' },
    47: { A: 'Ile znaków ma zapis daty', B: 'Czy kolumna ma indeks', D: 'Kto wpisuje daty do tabeli' },
    48: { B: 'Numer sekundy', D: 'Kolumna z dniem tygodnia' },
    49: { D: 'Tak, jeśli konto ma mało praw' },
    50: { D: 'Osobna tabela z kluczem obcym' },
    51: { C: 'Dla cen i liczby sztuk' },
    59: { A: 'Indeksy na innych tabelach znikną', B: 'Kolumna straci swoją nazwę' },
    66: { B: 'Straci jakość przy zapisie', C: 'Nie da się go odczytać w Javie' },
    69: { D: 'MySQL nie zapisuje znaków spoza alfabetu' },
    73: { D: 'Komputera, który wysłał dane jako drugi' },
    76: { D: 'Sumować ceny od najmniejszej' },
    81: { D: 'Wstawić dzisiejszą datę' },
    83: { D: 'Tyle mieści jeden wiersz' },
    84: { B: 'W pliku CSS strony', C: 'W nazwie kolumny' },
    96: { A: 'Zły format liczby w CSS', D: 'Błąd zaokrąglania w przeglądarce' },
    98: { D: 'kwota INT, a waluta tylko w opisie projektu' },
  },
  w: {
    1: 'Sztuki liczysz w całości, dodajesz i odejmujesz, więc potrzebna jest liczba bez ułamka. INT mieści do około 2 miliardów. W Javie odpowiada mu int lub Integer, gdy kolumna może być pusta.',
    2: 'Dłuższego tekstu VARCHAR(50) nie przyjmie i zgłosi błąd. Zawsze 50 znaków zajmuje CHAR(50), a VARCHAR tyle, ile wpiszesz. Limit to reguła, a nie rezerwacja miejsca.',
    3: 'BigDecimal liczy na cyfrach dziesiętnych, tak jak DECIMAL, więc 19.99 zostaje 19.99. Odczyt przez getBigDecimal(). Zamiana na double od razu gubi dokładność i późniejsze zaokrąglenie jej nie odda.',
    4: 'W systemie dwójkowym 0.1 ciągnie się bez końca, jak 0,333… w zwykłym zapisie, więc trzeba gdzieś uciąć. Procesor i Java działają poprawnie. Suma dwóch takich przybliżeń daje 0.30000000000000004.',
    5: 'DATE to sam dzień, bez godziny, i dokładnie to samo znaczy LocalDate. LocalDateTime dokładałby północ, której nikt nie podał. Odczyt: getObject("dzien", LocalDate.class).',
    6: '128 bitów daje tyle możliwości, że powtórki w praktyce się nie zdarzają. Może go nadać sama aplikacja, bez pytania bazy o następny numer. Płacisz długością: 36 znaków w zapisie.',
    7: 'Dopisek mówi bazie: to już jest JSON, sprawdź go. Bez niego tekst trafi do kolumny jako zwykły napis w cudzysłowie, a szukanie w środku nic nie da. Zły JSON zostanie wtedy odrzucony.',
    8: 'Możesz zapytać np. o wszystkich z ustawieniem „ciemny motyw”, a indeks GIN to przyspieszy. Zwykły tekst trzeba by czytać w całości. H2 potrafi dużo mniej, więc test na H2 nie sprawdzi takich zapytań.',
    9: 'Pierwsza liczba to wszystkie cyfry, druga te po przecinku. Przed przecinkiem zmieści się więc 8 cyfr, czyli najwięcej 99 999 999.99. To częsta pomyłka przy dobieraniu rozmiaru.',
    10: 'Są dwie wartości i nikt nie wpisze „tak”, „TAK” i „T” na trzy sposoby. W Javie to boolean. Jeśli kolumna może być pusta, dochodzi trzeci stan, więc zwykle dodaj NOT NULL.',
    11: 'Teksty układają się jak słowa, znak po znaku: „1” stoi przed „4”, a „4” przed „9”. Długość liczby nie ma znaczenia. Pomoże ORDER BY CAST(rozmiar AS INT), a najlepiej zmiana typu.',
    12: 'Obie liczby są całkowite, więc ułamek przepada: z 2.5 zostaje 2, a nie zaokrąglone 3. Napisz 10 / 4.0. Najczęściej boli to przy procentach, gdzie nagle wychodzi zero.',
    13: 'Kolumna ma dwa miejsca, więc baza zaokrągliła 19.999 do 20.00 i nic nie powiedziała. Błędu nie ma, bo liczba się mieści. Jeśli trzecie miejsce jest ważne, np. w cenie paliwa, daj DECIMAL(6,3).',
    14: 'DECIMAL(5,2) to 5 cyfr razem, więc przed przecinkiem zostają trzy: najwyżej 999.99. Końcówkę baza potrafi zaokrąglić, ale części przed przecinkiem nie obetnie, bo zmieniłaby kwotę.',
    15: '„kalosze” ma 7 znaków, a limit to 5. Baza woli odrzucić, niż po cichu uciąć. MySQL w starym trybie potrafił ucinać i ludzie tracili końcówki nazwisk. Kolumna sama się nie powiększa.',
    16: 'Typ DATE sprawdza kalendarz, także lata przestępne, i niczego nie poprawia po swojemu. Kolumna VARCHAR przyjęłaby to bez słowa, a kłopot wyszedłby przy pierwszym sortowaniu.',
    17: 'Granica to 31 maja o północy, bo sama data zamienia się w godzinę 00:00. Wizyta o 14:00 jest już później i odpadła. Tak giną zamówienia z ostatniego dnia miesiąca.',
    18: 'Zakres „od włącznie, do wyłącznie” obejmuje cały 31 maja, co do sekundy. Nie musisz pamiętać, ile dni ma miesiąc. Ten sam zapis działa dla dnia, tygodnia i roku.',
    19: 'Luty 2026 nie ma 31 dni, więc wynik to ostatni dzień miesiąca. Dodanie 30 dni dałoby 2 marca, bo to inne pytanie. Przy abonamentach zdecyduj, którego z nich używasz.',
    20: 'Od 10 do 13 maja są 3 noce: 10, 11 i 12. DATEDIFF liczy przejścia przez północ, a nie dni na palcach, bo tych jest cztery. W hotelu płaci się właśnie za noce.',
    21: 'To największa liczba typu INT, więc o jeden więcej się nie mieści. Java po cichu dałaby -2147483648, a baza zgłasza błąd. Gdy liczby mogą być duże, zamień jedną na BIGINT.',
    22: 'Cztery znaki, ale każda z tych polskich liter zajmuje w UTF-8 dwa bajty, więc 4 × 2 = 8. Limit VARCHAR(n) dotyczy w H2 i PostgreSQL znaków. W Oracle bywa liczony w bajtach.',
    23: 'CAST zamienił tekst na liczbę, więc + dodaje: 12 + 5. W Javie "12" + 5 dałoby „125”, stąd pomyłka. W SQL teksty łączy się znakami ||.',
    24: '2.7 zaokrągla się w górę do 3, a 3.2 w dół do 3. H2 i PostgreSQL przy zamianie na INT zaokrąglają, a Java przy (int) 2.7 obcina do 2. Ten sam rachunek w dwóch miejscach da różne wyniki.',
    25: 'Południe w Polsce latem to 10:00 czasu UTC, bo zegar jest dwie godziny do przodu. Baza porównuje chwile, a nie napisy. Dlatego dane z kilku krajów da się ułożyć po kolei.',
    26: 'Wielka i mała litera to dwa różne znaki, więc tekst nie jest równy. Klient mógłby założyć drugie konto na ten sam adres. E-maile zapisuj małymi literami, wtedy UNIQUE zadziała.',
    27: 'Liczby wpisane z kropką są w SQL dokładne (DECIMAL). Wynik 0.30000000000000004 pojawia się dopiero w DOUBLE i w Javie. Ten sam zapis znaczy więc co innego w dwóch językach.',
    28: 'EXTRACT wyciąga jedną część daty jako liczbę. Są też MONTH, DAY i HOUR. W warunku WHERE na dużej tabeli lepszy jest zakres dat, bo funkcja na kolumnie omija zwykły indeks.',
    29: 'Zero na początku nie zmienia wartości liczby, więc baza go nie pamięta. Zostaje osiem cyfr i nikt się nie dodzwoni. Telefon i kod pocztowy to teksty, nawet jeśli widać same cyfry.',
    30: 'Bywa z +48, spacjami i zerem na początku, a takich rzeczy liczba nie pomieści. Sprawdź to pytaniem: czy ktoś będzie dodawał telefony? Nie, więc to nie liczba.',
    31: 'Dokładnie co do grosza i z miejscem na 10 cyfr przed przecinkiem. „zł” w tekście uniemożliwi sumowanie. Walutę zapisz w osobnej kolumnie, bo z samej liczby jej nie odczytasz.',
    32: 'Urodziny to dzień z kalendarza, wszędzie ten sam. Ze strefą mogłyby przesunąć się o dzień dla kogoś w innym kraju. Wiek za rok będzie nieprawdziwy, więc licz go z daty.',
    33: 'Zapisujesz konkretną chwilę na osi czasu, a godzinę pokazujesz według strefy klienta. Sama godzina bez strefy nie powie, kto był pierwszy: Warszawa czy Lizbona.',
    34: 'Zanim BigDecimal zacznie działać, 0.1 jest już przybliżeniem i on je wiernie kopiuje. Wypisz pierwszy: 0.1000000000000000055… Cudzysłów sprawia, że dostaje dokładnie te cyfry, które widzisz.',
    35: 'Łatwo pomylić dzień z miesiącem albo zgubić cudzysłów, a tekst od klienta może zmienić zapytanie. setObject(1, localDate) przekazuje dzień bez zgadywania formatu.',
    36: 'W Polsce czytamy dzień jako pierwszy, w USA miesiąc. Oba dni istnieją, więc nikt nie zauważy pomyłki. Zapis 2026-05-04 rozumieją wszyscy, a do tego dobrze się sortuje.',
    37: 'Stała długość to właśnie zadanie dla CHAR. Do INT się nie zmieści, bo to 13 cyfr, a zero na początku by zniknęło. CHAR krótszy kod dopełni spacjami, więc długość i cyfry sprawdź przez CHECK.',
    38: 'Dwuczłonowe nazwisko z łatwością przekracza 20 znaków, a baza odrzuci cały zapis. VARCHAR(100) zajmie tyle samo dla krótkich nazwisk, więc oszczędność jest pozorna.',
    39: 'Baza zapisuje trzy litery i ich długość, a limit to tylko reguła. Miejsce rezerwuje dopiero CHAR, bo dopełnia tekst spacjami do pełnej długości. Duży limit warto jednak uzasadnić.',
    40: 'Stała długość znaczy dosłownie stała. W Javie dostaniesz „Ala” i siedem spacji, więc equals("Ala") da false, choć na ekranie nic nie widać. Do imion używaj VARCHAR.',
    41: 'Pomiar i tak jest przybliżony, a błąd na szesnastej cyfrze nic tu nie znaczy. DOUBLE zajmuje 8 bajtów i szybko się liczy. Pieniądze to co innego: tam grosz musi się zgadzać.',
    42: 'Dwie drogi do „tego samego” wyniku mogą różnić się na siedemnastym miejscu i znak = powie „nie”. Sprawdź, czy różnica jest mniejsza niż np. 0.0001. Dla kwot użyj DECIMAL, wtedy = działa.',
    43: 'Rachunki są dokładne i szybkie, ale 1990 może znaczyć 19,90 zł albo 1990 zł. Nazwa kwota_grosze ratuje przed ceną sto razy za wysoką. Zamianę na złote rób w jednym miejscu.',
    44: 'Baza nie wie, co znaczy waluta w sąsiedniej kolumnie, i doda 100 zł do 100 €. Nie zgłosi żadnego błędu. Użyj GROUP BY waluta, a przeliczanie po kursie zrób osobno.',
    45: 'Latem Polska jest dwie godziny przed UTC, więc jest tam jeszcze 31 maja, 22:30. Raport „za czerwiec” liczony w UTC zgubi ten zakup. Granice miesiąca licz w polskiej strefie.',
    46: 'Umówiliście się na zegar w Warszawie, a nie na chwilę UTC. Gdyby zmieniono przepisy o czasie letnim, zapisana chwila wskazałaby 9:00 albo 11:00. Dla rzeczy, które już się stały, UTC jest dobre.',
    47: 'Sama kolumna tego nie powie, bo „10:00” wygląda tak samo wszędzie. Bez ustaleń połowa kodu założy UTC, a połowa czas polski, i godziny rozjadą się o jedną lub dwie.',
    48: 'Tej nocy zegar cofa się z 3:00 na 2:00, więc godzina 2:30 występuje dwa razy. Pierwsza ma +02, a druga +01. Bez przesunięcia nie wiadomo, co było wcześniej.',
    49: 'Skrótu nie da się odwrócić, więc wyciek tabeli nie daje od razu haseł. Ukryta nazwa kolumny nikogo nie zatrzyma. Skrót BCrypt ma 60 znaków; zostaw zapas, np. 100.',
    50: 'Operator daje bezpieczny numer zastępczy, a Ty masz dużo mniej wymagań PCI DSS do spełnienia. Kart, których nie masz, nikt Ci nie ukradnie. Typ kolumny nie ma tu znaczenia.',
    51: 'Przykład: ustawienia ekranu albo odpowiedź z obcego API do wglądu. Każdy wiersz może mieć inne pola i nie trzeba zmieniać tabeli. Gdy zaczniesz po czymś szukać, zrób z tego kolumnę.',
    52: 'Baza widzi jeden dokument i nie zatrzyma ceny „drogo” ukrytej w środku ani brakującej nazwy. Suma wymaga wyciągania i zamiany każdej wartości. Rzeczy stałe trzymaj w kolumnach.',
    53: 'To 2 bajty, czyli od -32 768 do 32 767. 255 to jeden bajt, a dwa miliardy to INT. Dla liczby sztuk w dużym magazynie może zabraknąć, a oszczędzasz tylko 2 bajty na wiersz.',
    54: '2147 mln / 10 mln to około 215 dni. Potem każdy INSERT skończy się błędem, a zmiana typu w ogromnej tabeli trwa godzinami. Dla zdarzeń od razu wybierz BIGINT.',
    55: 'int w Javie mieści tyle co INT, więc numer 3 000 000 000 się nie zmieści. H2 rzuci wyjątek, inne sterowniki bywają mniej uprzejme. Używaj getLong(), bo typ musi pasować po obu stronach.',
    56: 'int nie może być null, więc sterownik oddaje 0 i nic nie mówi. Zero wygląda jak prawdziwa liczba: „nie ma w magazynie” zamiast „nie policzono”. Użyj getObject("sztuk", Integer.class).',
    57: 'Baza zna wtedy listę dozwolonych słów i odrzuci każde inne. Większy limit tylko przyjmie dłuższą literówkę. W Javie dołóż enum, wtedy pomyłki nie przepuści już kompilator.',
    58: 'CHECK zamieniasz jednym poleceniem, a w tabeli statusów po prostu dodajesz wiersz. Typ ENUM w bazie też można rozszerzyć, ale usunięcie wartości bywa trudne.',
    59: 'Każdy wiersz może wymagać zapisu od nowa, a w tym czasie nikt inny nie zapisze. Sklep stoi. Bezpieczniej: nowa kolumna, kopiowanie partiami i przełączenie na końcu.',
    60: 'Liter nie da się zamienić na liczbę, a baza nie zgaduje, że M to np. 38. Cała zmiana się cofa i kolumna zostaje tekstowa. Najpierw znajdź takie wiersze i zdecyduj, co z nimi.',
    61: 'Indeks jest ułożony według tekstów, a pytasz o przeliczoną liczbę, więc baza musi przeliczyć każdy wiersz. Lepiej poprawić typ kolumny. Wtedy wystarczy rozmiar = 39.',
    62: 'Zakres pasuje do kolejności w indeksie: baza znajduje początek i czyta do końca roku. Funkcja na kolumnie każe liczyć rok dla każdego wiersza. Wynik obu zapytań jest taki sam.',
    63: 'Trzy cyfry razem i jedna po przecinku: od 0 do 99,9. INT zgubiłby połówkę i klient dostałby za duże buty. DOUBLE też by zadziałał, ale po co przybliżenie, skoro jest dokładny typ.',
    64: 'Typ pilnuje liczby cyfr, a CHECK sensu. Sam DECIMAL przepuściłby -20 albo 500, czyli rabat, po którym sklep dopłaca klientowi. „15%” jako tekst nie nadaje się do liczenia.',
    65: 'Najgorsza jest tabela, w której są obie wersje: jeden produkt tanieje o 15%, a drugi o 0,15%. Baza różnicy nie zauważy. Nazwa rabat_procent usuwa wątpliwość.',
    66: 'Tysiąc zdjęć to 5 GB, które trzeba kopiować co noc i przywracać po awarii. Zapisać i odczytać się je da. Zwykle plik leży w magazynie, a w bazie jego nazwa.',
    67: 'Rozumie IPv4, IPv6 i podsieci, więc zapytasz o wszystkie adresy z jednej sieci. Do INT zmieści się najwyżej IPv4. W innych bazach wystarczy VARCHAR(45), bo tyle ma najdłuższy zapis IPv6.',
    68: 'Trzy cyfry przed przecinkiem wystarczą do 180 stopni, a sześć po nim to dokładność około 10 cm. INT zgubiłby ułamek, czyli nawet 100 km. Do szukania w okolicy jest PostGIS.',
    69: 'Tamto „utf8” mieści najwyżej 3 bajty na znak, a emoji ma 4. Polskie litery mają po 2, więc długo nic nie widać. Od razu wybieraj utf8mb4, to prawdziwe UTF-8.',
    70: 'Magiczna data psuje obliczenia, np. liczba dni do końca wyjdzie w milionach, a ktoś pokaże ją klientowi. NULL mówi wprost: nie ma końca. Zapisz tę umowę w opisie kolumny.',
    71: 'Z daty odczytasz też „czy”: pusta znaczy, że jeszcze nie. Dwie kolumny mogą sobie zaprzeczyć, np. „nieopłacone” z datą płatności. Jedna informacja, jedno miejsce.',
    72: 'Baza wpisze go także przy ręcznym INSERT i imporcie, więc nikt o nim nie zapomni. DEFAULT działa tylko przy dodawaniu. Czas ostatniej zmiany trzeba ustawiać osobno.',
    73: 'Inaczej odpowiedź może mieć datę wcześniejszą niż pytanie i rozmowa ułoży się w złej kolejności. Baza jest jedna dla wszystkich, więc jej zegar pasuje najlepiej. Serwery i tak synchronizuj przez NTP.',
    74: 'Liczba 500 nie mówi, czy to pół kilo, czy pół tony. waga_g albo waga_kg widać w każdym zapytaniu. Typ ani indeks jednostek nie sprawdzą, a przez taką pomyłkę NASA straciła sondę.',
    75: 'REAL pamięta około 7 cyfr, a DOUBLE około 15. Oba są przybliżone, więc żaden nie nadaje się na pieniądze. Przy 16 777 217 REAL gubi już nawet liczbę całkowitą.',
    76: 'Każda cena ma malutki błąd, a dziesięć tysięcy takich błędów się sumuje. Doklejanie grosza tylko ukryje problem do następnego raportu. Kolejność sumowania zmieni błąd, ale go nie usunie.',
    77: 'Obie drogi mogą różnić się o grosz i obie da się uzasadnić. Ważne, by wszędzie była ta sama: w koszyku, na fakturze i w raporcie. Zapytaj, zapisz regułę i przykryj ją testem.',
    78: '3 × 33.33 to 99.99, więc brakujący grosz trzeba komuś dodać. Trzecie miejsce po przecinku nic nie da, bo nikt nie zapłaci 0,3 grosza. Suma części zawsze musi wrócić do całości.',
    79: 'W alfabecie „ł” stoi zaraz po „l”, ale numer tego znaku jest większy niż „z”. Bez polskich reguł trafi więc na koniec listy. Indeks i kolejność dodania tego nie zmienią.',
    80: 'Pytanie bez odpowiedzi to co innego niż odpowiedź „zero”. Średnia liczona z zer i z braków da różne wyniki: AVG pomija puste. Umowne -1 ktoś kiedyś doda do sumy.',
    81: 'Pusty tekst to nie data, więc baza by go odrzuciła i klient zobaczyłby błąd serwera. 1970 rok albo dzisiejsza data to zmyślone dane, których nikt potem nie odróżni od prawdziwych.',
    82: 'Od dzisiejszej północy do jutrzejszej, więc mieści się cała doba. Znak = trafi tylko w północ, bo kolumna ma też godzinę. Ostatnia opcja pyta o przyszłość.',
    83: 'Kiedyś dłuższy tekst nie mieścił się w jednym bajcie długości i tak zostało w zwyczaju. SQL ani Java tego nie wymagają. Wybierz limit z powodu: tyle znaków przyjmie etykieta, formularz lub reguła.',
    84: 'Baza to ostatnia ochrona i odpowiada kodem błędu. Klient powinien zobaczyć „najwyżej 100 znaków”, zanim wyśle formularz. Obie liczby muszą być takie same, więc trzymaj je w jednym opisie.',
    85: 'LocalDateTime nie wie, czyja to godzina, więc sterownik wstawia strefę połączenia. Na serwerze w UTC godziny przesuną się o jedną lub dwie. Zapisuj OffsetDateTime, wtedy niczego nie trzeba zgadywać.',
    86: 'Hibernate dobiera kolumnę do pola, a double jest przybliżone, więc grosze zaczną uciekać już w bazie. Zmień pole na BigDecimal i ustaw precision oraz scale. Sama kolumna DECIMAL nie wystarczy.',
    87: 'equals() w BigDecimal porównuje też liczbę miejsc, a 79.9 ma jedno, 79.90 dwa. Wartość jest ta sama. Użyj compareTo() == 0, a test przestanie padać bez powodu.',
    88: 'Kurs 4,2837 obcięty do 4,28 przy milionie daje różnicę 3700 zł. Zaokrąglij dopiero wynik, do groszy. To ogólna zasada: im wcześniej zaokrąglisz, tym większy błąd na końcu.',
    89: 'Najmniejszy typ całkowity wystarczy, ale to CHECK pilnuje skali. Bez niego ktoś zapisze 11 i popsuje średnią. DOUBLE dopuściłby ocenę 3,7, której w ankiecie nie ma.',
    90: 'To worek na wszystko: „10” stoi przed „9”, a data nie jest sprawdzana. Każde zapytanie musi zgadywać, co jest w środku. Użyj osobnych kolumn albo tabel.',
    91: 'Podaj przykład 0.1 + 0.2 i powiedz o DECIMAL oraz BigDecimal z tekstu. Szybkość i rozmiar przemawiają akurat za double, więc nie one są powodem. Dodaj, że do pomiarów double jest dobry.',
    92: 'Chwila jest jedna dla całego świata, a zmienia się tylko sposób pokazania. Czas serwera zmieni się po przeprowadzce do innej strefy. Dodaj wyjątek: przyszłe spotkania potrzebują nazwy strefy.',
    93: 'Wspomnij o spacjach dopełnianych przez CHAR i o tym, że w PostgreSQL nie jest on szybszy. PLN, EUR czy kod kraju mają stałą długość, więc tam pasuje. 255 to przyzwyczajenie, a nie reguła.',
    94: 'Dla kolumny z godziną ostatni dzień kończy się na północy, więc prawie cały przepada. Używaj znaków >= i <. Pozostałe trzy zdania są prawdziwe.',
    95: 'Tu pomyłki kosztują najwięcej i najtrudniej je potem odwrócić: grosz raz zgubiony nie wróci, a daty w tekście trzeba zgadywać. Za krótki VARCHAR poprawisz jednym poleceniem.',
    96: 'Tak długi ogon cyfr daje tylko zapis przybliżony. Baza mogła mieć DECIMAL, a Java i tak zamieniła go na double. Prześledź drogę liczby od kolumny do ekranu i znajdź to miejsce.',
    97: 'Porządek nie jest losowy, tylko alfabetyczny: „1”, „4”, „9”. To znak, że kolumna jest tekstem. Doraźnie pomoże CAST w ORDER BY, a na stałe zmiana typu.',
    98: 'Kwota jest dokładna, a waluta stoi obok w każdym wierszu. INT bez groszy zaokrągli ceny, a wiedza zapisana poza tabelą zginie przy pierwszej zmianie zespołu.',
    99: 'Treść artykułu może mieć 500 albo 50 000 znaków i żaden limit nie byłby prawdziwy. Kod waluty ma dokładnie trzy. Rozmiar i tak sprawdź w aplikacji, żeby nikt nie wysłał 100 MB.',
    100: 'Dobrze dobrany typ to mniej sprawdzania w kodzie i raporty, które się zgadzają. VARCHAR przyjmie wszystko, także bzdury. REAL i pieniądze to najdroższa z tych pomyłek.',
  },
};

module.exports.nowe = [
  { po: 8, h: 'Prześledź to sam: cztery ciche pomyłki', t: 'Żadne z tych pytań nie kończy się błędem. Każde daje inny wynik, zależnie od typu.\n\n1. **Ułamki.** `DOUBLE` daje sumę z ogonkiem, `DECIMAL` równe 0.30.\n2. **Kolejność.** Tekst porównuje się znak po znaku, a `1` stoi przed `9`. Dlatego „10” wyprzedza „9”.\n3. **Dzielenie.** Dwie liczby całkowite dają całkowitą. Wystarczy kropka po jednej stronie.\n4. **Koniec miesiąca.** Data bez godziny oznacza północ na początku dnia. `BETWEEN` do 31 maja kończy się więc, zanim ten dzień naprawdę się zacznie. Wieczorne zamówienie znika z raportu.\n\nTakich pomyłek nie wyłapie kompilator. Wyłapie je test, w którym jest grosz, liczba dwucyfrowa i ostatni dzień miesiąca.', k: String.raw`import java.sql.*;

static List<String> pytaj(Statement s, String sql) throws SQLException {
    List<String> wynik = new ArrayList<>();
    try (ResultSet r = s.executeQuery(sql)) {
        while (r.next()) wynik.add(r.getString(1));
    }
    return wynik;
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:typy"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE kwoty (a DOUBLE PRECISION, b DOUBLE PRECISION, c DECIMAL(10,2), d DECIMAL(10,2))");
    s.execute("INSERT INTO kwoty VALUES (0.1, 0.2, 0.1, 0.2)");
    System.out.println("DOUBLE:  " + pytaj(s, "SELECT a + b FROM kwoty"));
    System.out.println("DECIMAL: " + pytaj(s, "SELECT c + d FROM kwoty"));

    s.execute("CREATE TABLE numery (tekst VARCHAR(5), liczba INT)");
    s.execute("INSERT INTO numery VALUES ('9', 9), ('10', 10), ('41', 41)");
    System.out.println("tekst:   " + pytaj(s, "SELECT tekst FROM numery ORDER BY tekst"));
    System.out.println("liczba:  " + pytaj(s, "SELECT liczba FROM numery ORDER BY liczba"));

    System.out.println("7 / 2:   " + pytaj(s, "SELECT 7 / 2"));
    System.out.println("z kropką równe 3.5: " + pytaj(s, "SELECT 7 / 2.0 = 3.5"));

    s.execute("CREATE TABLE zamowienia (nr INT, zlozono TIMESTAMP)");
    s.execute("INSERT INTO zamowienia VALUES (1, '2026-05-10 12:00:00'), (2, '2026-05-31 18:30:00')");
    System.out.println("BETWEEN: " + pytaj(s,
            "SELECT nr FROM zamowienia WHERE zlozono BETWEEN '2026-05-01' AND '2026-05-31' ORDER BY nr"));
    System.out.println("< 1 czerwca: " + pytaj(s,
            "SELECT nr FROM zamowienia WHERE zlozono >= '2026-05-01' AND zlozono < '2026-06-01' ORDER BY nr"));
}
// DOUBLE:  [0.30000000000000004]
// DECIMAL: [0.30]
// tekst:   [10, 41, 9]
// liczba:  [9, 10, 41]
// 7 / 2:   [3]
// z kropką równe 3.5: [TRUE]
// BETWEEN: [1]
// < 1 czerwca: [1, 2]`,
    grafika: { plik: 't-dobierz', svg: ['tabele', { title: 'Wartość i jej typ', alt: 'Tabela sześciu wartości. Cena 79,90 to DECIMAL, a DOUBLE gubi grosze. Kod 05-600 to VARCHAR, bo INT gubi zero. Dzień urodzin to DATE. Chwila zakupu to TIMESTAMP ze strefą. Liczba sztuk to INT. Stan zamówienia to VARCHAR z CHECK.', note: 'Same cyfry nie znaczą jeszcze, że to liczba.', tables: [{ name: 'Dobierz typ', cols: ['wartość', 'typ', 'czego unikać'], rows: [['cena 79,90', 'DECIMAL(10,2)', 'DOUBLE gubi grosze'], ['kod 05-600', 'VARCHAR(10)', 'INT gubi zero'], ['urodziny', 'DATE', 'tekst nie zna dni'], ['chwila zakupu', 'TIMESTAMP ze strefą', 'sama data gubi godzinę'], ['sztuk 12', 'INT', 'VARCHAR psuje kolejność'], ['stan zamówienia', 'VARCHAR i CHECK', 'dowolny tekst']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'ok', '3,1': 'ok', '4,1': 'ok', '5,1': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: faktury bez zgubionego grosza', t: 'Program zapisuje sprzedaż przez JDBC i liczy raport za maj. Sprawdza też, co baza odrzuci, zanim to zepsuje raport.\n\n1. **Rekord `Sprzedaz`** ma typy pasujące do kolumn: `BigDecimal`, `LocalDate`, `Integer`, który może być pusty.\n2. **`setObject()`** z datą: nie sklejasz tekstu i nie zgadujesz kolejności dnia i miesiąca.\n3. **Trzecia liczba po przecinku.** `DECIMAL(10,2)` nie odrzuci 0,005, tylko ją zaokrągli. Jeśli zaokrąglanie ma mieć znaczenie, zrób je sam w Javie i świadomie wybierz sposób.\n4. **„drogo” i 30 lutego** baza odrzuca kodem z grupy 22. To grupa „zła wartość”.\n5. **Za duża kwota** też: `DECIMAL(10,2)` mieści osiem cyfr przed przecinkiem.', k: String.raw`import java.sql.*;

record Sprzedaz(String kod, BigDecimal kwota, LocalDate dzien, Integer rabat) { }

static String sprobuj(Statement s, String wartosci) {
    try {
        s.executeUpdate("INSERT INTO sprzedaz VALUES (" + wartosci + ")");
        return "przyjęte";
    } catch (SQLException e) {
        return "odmowa " + e.getSQLState();
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:faktury"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE sprzedaz (kod VARCHAR(10), kwota DECIMAL(10,2), dzien DATE, rabat INT)");
    List<Sprzedaz> dane = List.of(
            new Sprzedaz("05-600", new BigDecimal("79.90"), LocalDate.of(2026, 5, 1), 10),
            new Sprzedaz("00-001", new BigDecimal("0.10"), LocalDate.of(2026, 5, 31), null),
            new Sprzedaz("30-002", new BigDecimal("500"), LocalDate.of(2026, 6, 1), null));
    try (PreparedStatement p = c.prepareStatement("INSERT INTO sprzedaz VALUES (?, ?, ?, ?)")) {
        for (Sprzedaz x : dane) {
            p.setString(1, x.kod());
            p.setBigDecimal(2, x.kwota());
            p.setObject(3, x.dzien());
            p.setObject(4, x.rabat());                     // null wejdzie jako NULL
            p.executeUpdate();
        }
    }
    try (PreparedStatement p = c.prepareStatement(
            "SELECT * FROM sprzedaz WHERE dzien >= ? AND dzien < ? ORDER BY dzien")) {
        LocalDate maj = LocalDate.of(2026, 5, 1);
        p.setObject(1, maj);
        p.setObject(2, maj.plusMonths(1));
        BigDecimal razem = BigDecimal.ZERO;
        try (ResultSet r = p.executeQuery()) {
            while (r.next()) {
                Sprzedaz x = new Sprzedaz(r.getString("kod"), r.getBigDecimal("kwota"),
                        r.getObject("dzien", LocalDate.class), r.getObject("rabat", Integer.class));
                System.out.println(x);
                razem = razem.add(x.kwota());
            }
        }
        System.out.println("maj razem: " + razem);
    }
    System.out.println("drogo:       " + sprobuj(s, "'a', 'drogo', '2026-05-01', 0"));
    System.out.println("30 lutego:   " + sprobuj(s, "'a', 1, '2026-02-30', 0"));
    System.out.println("sto milionów: " + sprobuj(s, "'a', 100000000, '2026-05-01', 0"));
    System.out.println("0.005:       " + sprobuj(s, "'grosz', 0.005, '2026-07-01', 0"));
    try (ResultSet r = s.executeQuery("SELECT kwota FROM sprzedaz WHERE kod = 'grosz'")) {
        r.next();
        System.out.println("zapisane jako " + r.getBigDecimal("kwota"));
    }
}
// Sprzedaz[kod=05-600, kwota=79.90, dzien=2026-05-01, rabat=10]
// Sprzedaz[kod=00-001, kwota=0.10, dzien=2026-05-31, rabat=null]
// maj razem: 80.00
// drogo:       odmowa 22018
// 30 lutego:   odmowa 22007
// sto milionów: odmowa 22001
// 0.005:       przyjęte
// zapisane jako 0.01` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Suma różni się od faktury o grosz.** Kwoty w `DOUBLE` albo `double` w Javie.\n- **Kod pocztowy ma cztery cyfry.** Zapisano go jako liczbę.\n- **Lista ma kolejność 1, 10, 2.** Liczby leżą w kolumnie tekstowej.\n- **Procent zawsze wynosi 0.** Dzielisz dwie liczby całkowite, np. `3 / 10`.\n- **Brakuje sprzedaży z ostatniego dnia miesiąca.** Winne jest `BETWEEN`.\n- **`Value too long for column`.** Tekst nie mieści się w `VARCHAR(n)`.\n- **`integer out of range`.** Numer przekroczył dwa miliardy. Zmień kolumnę na `BIGINT`.\n- **Godziny przesunięte o jedną lub dwie.** Chwila zapisana bez strefy.\n- **`\'PL \'` nie równa się `"PL"` w Javie.** `CHAR` dopełnił tekst spacjami.' },
];
