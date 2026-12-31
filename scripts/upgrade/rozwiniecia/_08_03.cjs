// 08/03 projektowanie tabel: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Ktoś mówi: „potrzebuję aplikacji do rezerwacji pokoi”. Zanim powstanie kod, trzeba zdecydować, jakie będą tabele. Dobry układ sprawia, że zapytania są proste, a błędne dane w ogóle nie wejdą. Nauczysz się przechodzić od zdań klienta do tabel.\n\nPo tej lekcji będziesz umieć:\n\n- zdecydować, co jest kolumną, a co osobną tabelą,\n- rozpoznać trzy rodzaje powiązań,\n- zapisać historię cen i rezerwacje bez kolizji,\n- nadać nazwy, które nie wymagają tłumaczenia.' },
    2: { t: 'Zadaj dwa pytania. Czy tego może być kilka? Czy to coś ma własne cechy? Jeśli choć raz „tak”, zrób osobną tabelę. Data urodzenia jest jedna, więc to kolumna. Telefonów może być kilka, więc to tabela.\n\nJest jeszcze trzeci powód: ta sama rzecz jest wspólna dla wielu wierszy. Kategorię „kalosze” wskazuje sto produktów, więc jej nazwa i opis powinny być w jednym miejscu.' },
    3: { t: 'Uczeń i jego legitymacja: jeden do jednego. Klasa i uczniowie: jedna klasa ma wielu uczniów, a uczeń jedną klasę. Uczniowie i kółka zainteresowań: uczeń chodzi na kilka, a kółko ma wielu uczniów. Do trzeciego przypadku nauczycielka prowadzi listę zapisów. Ta lista to dodatkowa tabela. Jeden jej wiersz mówi: „Ola chodzi na szachy”.' },
    4: { t: 'Różnią się tym, gdzie leży klucz obcy. Przy „jeden do wielu” leży po stronie „wiele”. Przy „jeden do jednego” dochodzi `UNIQUE`, żeby drugi wiersz nie wskazał tej samej osoby. Przy „wiele do wielu” żadna z dwóch tabel nie ma miejsca na listę numerów, więc potrzebna jest trzecia:' },
    5: { t: '„Produkt ma kilka zdjęć w ustalonej kolejności i kilka rozmiarów, każdy z liczbą sztuk”. Rzeczy to produkt, zdjęcie i rozmiar. „Kilka” mówi, że zdjęcia i rozmiary dostaną własne tabele z numerem produktu:' },
    6: { t: 'Zamówienie ma wiele produktów, a produkt trafia do wielu zamówień. Liczba sztuk nie jest cechą ani zamówienia, ani produktu, tylko tej pary, dlatego trafia do tabeli w środku. Klucz z dwóch kolumn nie pozwoli dodać tego samego produktu dwa razy:' },
    7: { t: 'Weź zdanie klienta i podkreśl rzeczy. Rzeczowniki to kandydaci na tabele, a ich cechy na kolumny. Potem przy każdej parze zapytaj w obie strony: ile? Na końcu ustal, co nie może się powtórzyć, np. ten sam pokój tej samej nocy:' },
    8: { t: 'Zasady, które spotkasz w większości projektów. Baza ich nie wymaga, ale dzięki nim nazwę kolumny zgadniesz bez zaglądania do schematu. Najważniejsze jest trzymanie się jednej zasady w całym projekcie:' },
    11: { t: 'Lista w tekście i ponumerowane kolumny. Taki zapis powstaje szybko i działa, dopóki dane tylko się wyświetla. Kłopot zaczyna się przy pierwszym pytaniu „które?” albo „ile?”. Klucza obcego na numery w środku tekstu też nie założysz:' },
    12: { t: 'Każda para to osobny wiersz, więc szukanie jest proste. Produkt może mieć zero, jedną albo sto kategorii i nie trzeba zmieniać tabeli. Baza pilnuje też, że każda z nich istnieje:' },
    13: { t: '- Najwyżej jedno i zawsze czytane razem: zwykłe kolumny.\n- Najwyżej jedno, ale duże, tajne lub rzadkie: osobna tabela 1:1.\n- Wiele po jednej stronie: klucz obcy.\n- Wiele po obu stronach: tabela pośrednia.\n- Trzy możliwe wartości na zawsze: `CHECK` albo enum, bez osobnej tabeli.\n- Wartość zmienia się w czasie i pytasz o przeszłość: osobne wiersze z datą „od”.' },
    14: { t: 'Rzeczy stają się tabelami, a ich cechy kolumnami. Pytanie „ile po każdej stronie?” wybiera powiązanie. Jeden wiersz to jeden fakt, a w komórce jest jedna wartość. Zanim zapiszesz skrypt, wpisz na kartce kilka prawdziwych przykładów i zadaj im pytania klienta.' },
  },
  o: {
    1: { B: 'Gdy ma więcej niż dziesięć znaków' },
    30: { D: 'Sortowaniem po rozmiarze pliku' },
    32: { B: 'Uruchomisz UPDATE rano 1 stycznia', C: 'Wpiszesz datę podwyżki w kodzie', D: 'Zmienisz cenę 31 grudnia wieczorem' },
    35: { B: 'Przyspieszyć zapytanie sprawdzające' },
    36: { B: 'Kasować powtórki raz w nocy', C: 'Zapisywać imiona zamiast numerów' },
    43: { C: 'Klucz obcy zablokuje poprawkę' },
    44: { B: 'Zajmuje za dużo miejsca', C: 'Liczby nie da się porównać z datą' },
    46: { D: 'Gdy wpisów jest mniej niż sto' },
    49: { D: 'Stałą wpisaną w kodzie strony' },
    50: { D: 'Za mało indeksów' },
    53: { A: 'O kolejności kolumny w tabeli' },
    55: { D: 'Z klas, które są już w kodzie' },
    56: { D: 'widokiem' },
    60: { B: 'Baza usuwa kolumny tylko w nocy', C: 'Kolumnę można usunąć dopiero z pustej tabeli', D: 'Nowa kolumna musi najpierw dostać indeks' },
    63: { D: 'Zwykły indeks na numerze' },
    64: { D: 'Nie działa razem z kolumną rok' },
    66: { D: 'Pacjent' },
    68: { A: 'Zajmują mniej miejsca niż 1, 2, 3', D: 'Baza szybciej sortuje liczby okrągłe' },
    69: { A: 'Baza zapisuje to sama', D: 'Tylko w dzienniku serwera' },
    71: { D: 'W tabeli, zamienione na długi tekst' },
    75: { C: 'Zmienić od razu, ale w nocy' },
    76: { D: 'Błąd klucza pokazany klientowi' },
    79: { D: 'Będę zmieniać wielkość liter przy każdym SELECT' },
    80: { D: 'Gdy adres ma więcej niż 50 znaków' },
    82: { B: 'Czy ma mieć indeks', C: 'Czy zapisać ją jako tekst', D: 'Czy ma stać przed imieniem' },
    86: { D: 'Trzymać opis w komentarzu w kodzie' },
    89: { D: 'Z typu tej kolumny' },
    90: { D: 'Przed samym wdrożeniem' },
    95: { D: 'Kolejność tabel w pliku' },
    97: { C: 'Indeksu na dacie rezerwacji', D: 'Kolumny z godziną przyjazdu' },
  },
  w: {
    1: 'Data urodzenia to kolumna: jest jedna i nic więcej o niej nie zapiszesz. Telefony, których może być kilka, to tabela. Pytaj więc „ile tego może być?”, a nie „jak długie to jest?”.',
    2: 'Sam klucz obcy pozwala, by wiele wierszy wskazało tę samą osobę. Dopiero UNIQUE zatrzyma drugi. NOT NULL pilnuje czegoś innego: że wskazana osoba w ogóle jest.',
    3: 'Klient i zamówienia, klasa i uczniowie, wpis i komentarze. Nawet „wiele do wielu” to w środku dwa razy „jeden do wielu”: od każdej strony do tabeli pośredniej.',
    4: 'Każdy jej wiersz to jedna para. Lista numerów w komórce utrudni szukanie, a klucz obcy w jednej tabeli pozwoli wskazać tylko jeden wiersz. Stąd trzecia tabela, a nie dodatkowa kolumna.',
    5: 'Numer zamówienia i numer produktu wystarczą, żeby odtworzyć powiązanie. Liczba sztuk albo ocena należy do pary, więc też trafia tutaj. Nazwy produktu nie kopiuj, znajdziesz ją przez klucz.',
    6: 'Liczba mnoga, bo w tabeli jest wielu klientów, i małe litery, bo wtedy nie trzeba cudzysłowu. Są też zespoły, które piszą liczbę pojedynczą. Ważniejsze od samej zasady jest trzymanie się jednej.',
    7: 'Spacje, myślniki i wielkie litery w nazwie wymuszają cudzysłów w każdym zapytaniu. Podkreślenie czyta się równie łatwo. DataUrodzenia bez cudzysłowu baza i tak zmieni na jedną wielkość liter.',
    8: 'Od razu wiadomo, dokąd prowadzi i że to numer, a nie cały klient. Przy dwóch powiązaniach z tą samą tabelą dopisz rolę: adres_dostawy_id, adres_faktury_id.',
    9: 'Zapytaj w obie strony: zamówienie ma wiele produktów, a produkt jest w wielu zamówieniach. „Wiele” wyszło dwa razy, więc potrzebna jest tabela pozycji. Jedno pytanie by tego nie pokazało.',
    10: 'Krótko i tak samo w każdej tabeli, więc nie trzeba niczego sprawdzać. Spotkasz też klient_id także w samej tabeli klientów, bo wtedy obie strony łączenia nazywają się tak samo.',
    11: 'Solaris ma tylko tag 12, ale tekst „12” zawiera znak „1”, a LIKE szuka znaków, a nie numerów. Dlatego list nie trzyma się w komórce. Z tabelą pośrednią wystarczy tag_id = 1.',
    12: 'Kalosze: 1 + 2 = 3, a kapcie: 3 z jednego zamówienia. Każda para ma własną liczbę sztuk, więc suma jest prosta. COUNT dałby 2 i 1, bo liczy wiersze, a nie sztuki.',
    13: 'Pasują dwa wiersze: ze stycznia i z czerwca, bo cena z 2027 roku jeszcze nie obowiązuje. ORDER BY od DESC stawia późniejszy na początku, a LIMIT 1 go wybiera. Stąd 95.',
    14: 'Pierwszy kończy się 12 maja, więc zajmuje noc 11/12, a drugi zaczyna się 15, jeszcze przed 16. Oba nachodzą. Warunek brzmi: tamten zaczyna się przed moim końcem i kończy po moim początku.',
    15: 'Pierwszy gość wyjeżdża 12, a drugi przyjeżdża 15, więc trzy noce są wolne. Dzień wyjazdu jednej osoby może być dniem przyjazdu drugiej, dlatego są tu znaki < i >, a nie <= i >=.',
    16: 'osoba_id jest tu kluczem głównym, więc jedna osoba ma najwyżej jeden profil. To najprostszy zapis 1:1. INSERT nie podmienia starego opisu, do tego służy UPDATE.',
    17: 'ORDER jest częścią ORDER BY, więc baza nie wie, że to nazwa. Cudzysłów by pomógł, ale trzeba by go pisać zawsze. Prościej nazwać tabelę zamowienia albo orders.',
    18: 'Nazwa w cudzysłowie pamięta wielkość liter, a bez niego H2 szuka KLIENCI. W PostgreSQL byłoby podobnie, tylko szukałby klienci. Najbezpieczniej w ogóle nie używać cudzysłowów w nazwach.',
    19: 'CHECK działa także przy UPDATE, więc wynik -1 nie przejdzie i zostaje 0. Sprzedaż ponad stan jest niemożliwa, nawet gdy dwie osoby klikną naraz. Aplikacja zamienia ten błąd na „brak w magazynie”.',
    20: 'Liczy się kolumna kolejnosc: przod 1, bok 2, spod 3. Numer id mówi tylko, w jakiej kolejności zdjęcia dodano. Przestawienie zdjęć to zmiana liczb w tej kolumnie.',
    21: 'Kalosze mają tłumaczenie, a kapcie nie, więc LEFT JOIN daje tam NULL. COALESCE bierze pierwszą niepustą wartość i wstawia polską nazwę. Klient nigdy nie zobaczy pustego miejsca.',
    22: 'Zapytanie szuka dla każdego wiersza jego odbicia: 1 → 2 ma parę 2 → 1. Dla 1 → 3 nie ma wiersza 3 → 1, więc osoba 3 odpada. To samo złączenie tabeli z samą sobą znajdzie „wspólnych znajomych”.',
    23: 'WHERE patrzy na jeden wiersz, a ten ma jedną cechę, więc nie spełni obu warunków. Trzeba połączyć tabelę dwa razy: raz dla koloru, raz dla rozmiaru. To cena za cechy trzymane jako wiersze.',
    24: 'Najpierw zostają dwa stany paczki 1, potem sortowanie stawia późniejszy na początku. Starsze zostają jako historia. Paczka 2 nie ma tu nic do rzeczy, bo odrzucił ją WHERE.',
    25: 'Regułę „jedno miejsce, jedna osoba” zapisuje klucz z dwóch kolumn. Miejsce A1 na innym seansie by przeszło, bo para jest inna. Kod nie musi pilnować, kto kliknął pierwszy.',
    26: 'Zdanie „wielu” po obu stronach zawsze prowadzi do tabeli w środku. Klucz u nauczyciela dałby mu jedną klasę. Dziesięć kolumn skończy się przy jedenastym nauczycielu.',
    27: 'Program musi rozciąć tekst, poprawić go i zapisać całość od nowa, a druga osoba może w tym czasie zrobić to samo. Odczyt całości jest łatwy i dlatego ten zapis tak kusi.',
    28: 'Szukanie wymaga trzech warunków z OR, a większość pól jest pusta. Czwarty numer to zmiana tabeli i kodu. W osobnej tabeli to po prostu jeszcze jeden wiersz.',
    29: 'Przykład: skan dokumentu, który czyta tylko jeden ekran i widzi go kilka osób. Reszta zapytań nie musi go ciągnąć. Gdy obie tabele czytasz zawsze razem, dostajesz tylko dodatkowy JOIN.',
    30: 'Bez ORDER BY po tej kolumnie baza odda zdjęcia dowolnie. Kolejność dodania przestaje się zgadzać, gdy klient coś przestawi. Nazwa pliku też nic nie mówi o jego życzeniu.',
    31: 'Nadpisana wartość znika na zawsze. Z historii odczytasz cenę na dowolny dzień: ostatnią z datą nie późniejszą niż ten dzień. Kolumna cena2 pamięta tylko jedną zmianę wstecz.',
    32: 'Zapytanie bierze ostatnią cenę z datą nie późniejszą niż dziś, więc 1 stycznia samo wybierze nową. Nikt nie musi siedzieć przy komputerze. UPDATE o północy łatwo zapomnieć albo zrobić za wcześnie.',
    33: 'Liczą się noce: 10 i 11 oraz 12 i 13, i żadna się nie powtarza. Dwunastego jeden gość rano wyjeżdża, a drugi po południu przyjeżdża. W sali na godziny zasada jest taka sama.',
    34: 'Czytaj to tak: każdy zaczyna się, zanim drugi się skończy. Ostatnia opcja to warunek odwrotny: wtedy na pewno się mijają. Równe daty początku to tylko jeden z wielu przypadków.',
    35: 'Sprawdzenie i zapis to dwa kroki, a między nimi mieści się druga osoba. Szybszy serwer tylko zmniejszy szansę. Unikalny wiersz odrzuci drugi zapis; PostgreSQL ma też EXCLUDE dla przedziałów dat.',
    36: 'Mniejszy numer jest zawsze pierwszy, więc (2, 1) nie przejdzie, a (1, 2) może być tylko raz. Kasowanie w nocy zostawia błąd na cały dzień. Przy szukaniu znajomych sprawdź obie kolumny.',
    37: 'Kierunek ma tu znaczenie: 1 obserwuje 2 to co innego niż 2 obserwuje 1, a oba są dozwolone. Zostaw klucz z pary i zakaz obserwowania siebie: CHECK (kto <> kogo).',
    38: 'Dopiero trójka „kalosze, 39, czarne” wskazuje jedną rzecz na półce. Jedna kolumna sztuk przy produkcie powie „mamy 12”, ale nie, czy są czarne 39. Liczba sztuk to cecha, a nie klucz.',
    39: 'Baza nie wie, którą tabelę sprawdzić, więc przyjmie numer artykułu, którego nie ma. Dwa klucze obce, produkt_id i artykul_id, oraz CHECK, że wypełniony jest dokładnie jeden, rozwiązują problem.',
    40: 'Telewizor ma przekątną, a kalosze wysokość cholewki. Płacisz brakiem typów i trudniejszym szukaniem, bo „39” i „czarny” są w tej samej kolumnie. Rozważ też kolumnę JSON.',
    41: 'Nowy język to nowe wiersze, bez zmiany tabeli i kodu. Kolumna nazwa_de wymaga poprawki w każdym zapytaniu. Brakujące tłumaczenie zastąpisz polską nazwą przez COALESCE.',
    42: 'Jeden wiersz to jeden przedział: 8–13 i 14–18. Pytanie „czy teraz otwarte?” to zwykły warunek. Niedziela bez wierszy znaczy zamknięte, a tekst trzeba by najpierw rozcinać.',
    43: 'Zamówienie trzyma tylko numer adresu, więc widzi jego obecną treść. Zapisz adres w zamówieniu albo twórz nową wersję zamiast poprawiać starą. Klucz obcy pilnuje istnienia wiersza, a nie jego treści.',
    44: 'Nikt nie będzie codziennie poprawiał wieku wszystkich klientów. Zapisuj to, co się nie zmienia: datę urodzenia, a wiek licz przy odczycie. Porównać z datą da się wtedy bez kłopotu.',
    45: 'Ktoś zmieni pozycję i zapomni o sumie, a wtedy nie wiadomo, która liczba jest prawdziwa. Licz ją z pozycji. Jeśli musi być zapisana, zmieniaj obie rzeczy w jednej transakcji.',
    46: 'Zwykle COUNT z indeksem wystarcza na długo. Licznik to druga kopia prawdy, więc może się pomylić. Dopisz zadanie, które co jakiś czas porówna go z tabelą polubień.',
    47: 'Cztery kolumny tak/nie to 16 układów, a sensownych jest kilka. Jedna kolumna status ma zawsze jedną wartość. Kiedy co się stało, zapisz osobno w datach, np. oplacono i wyslano.',
    48: 'Literówka „oplacoen” nie przejdzie, a odczyt jest zrozumiały bez zaglądania do kodu. Dowolny tekst wpuści trzy pisownie tego samego. Liczby 1–5 po roku nic nikomu nie mówią.',
    49: 'Dane zmieniane przez ludzi trzymaj w tabeli, a nie w kodzie. Kierownik doda wiersz na ekranie i gotowe. Enum albo CHECK oznaczałby zmianę programu i wdrożenie dla każdej nowej kategorii.',
    50: 'Poszukaj grup kolumn, które są wypełnione razem, np. dane firmy i dane osoby. Każda taka grupa to pewnie osobna rzecz. Puste pola same nie zajmują wiele, kłopotem jest bałagan w znaczeniu.',
    51: 'Imię jest jedno i nie ma własnych cech, więc to kolumna. Poprawka „Ala” na „Alicja” w tabeli imion zmieniłaby je wszystkim Alom naraz. Do tego każde zapytanie miałoby zbędny JOIN.',
    52: 'Sama „data” zmusza do zgadywania: utworzenia, płatności czy wysyłki? Nazwa ma odpowiadać na pytanie „kiedy co się stało”. data2 pojawia się zwykle wtedy, gdy pierwsza była źle nazwana.',
    53: 'Sto złotych i sto euro to ta sama liczba, a różnica netto i brutto to 23%. Nazwa kwota_brutto i osobna kolumna waluta oszczędzą pomyłek. Później nikt już tego nie odtworzy.',
    54: '90 minut to film, a 90 sekund to zwiastun. Każdy odczyta to po swojemu i jeden z programów się pomyli. Napisz czas_trwania_min. Ta sama zasada dotyczy wagi i rozmiaru pliku.',
    55: '„Klient rezerwuje pokój”: klient, pokój, rezerwacja. Potem w obie strony pytaj „ile?”. Ekran często pokazuje kilka rzeczy naraz, więc nie jest dobrą podpowiedzią dla tabel.',
    56: 'Rezerwacja ma własne cechy: daty, cenę, liczbę osób. Można ją odwołać i opłacić. Podobnie „kupuje” staje się zamówieniem, a „zapisuje się” zapisem na kurs.',
    57: 'Przykłady od razu pokażą, że np. drugi telefon nie ma gdzie wejść. Sprawdź też dziwne przypadki: klient bez zamówień, zamówienie zwrócone. Kartka kosztuje minuty, wdrożenie dni.',
    58: 'Dziś nie wiesz jeszcze, jakie będą kolumny, więc i tak ją zmienisz. Nowa tabela to łatwa zmiana. Trudniej usunąć coś, czego już ktoś używa, choćby przypadkiem.',
    59: 'Najpierw nowa tabela i dane skopiowane po jednym wierszu na produkt. Starą kolumnę usuń na końcu, gdy nowa wersja aplikacji już działa. kategoria2 i kategoria3 to powrót do ponumerowanych kolumn.',
    60: 'Przy wdrożeniu przez chwilę działają obie wersje, a stara zapyta o kolumnę i dostanie błąd. Zostawiając ją, możesz też wrócić do poprzedniej wersji. Baza sama nie wymaga żadnej przerwy.',
    61: 'Z czasem „jeden do wielu” staje się „wiele do wielu z datą”: uczeń ma wiele klas, każdą w innym roku. klasa_id u ucznia pamięta tylko obecną, a kopia ucznia rozdzieliłaby jego oceny.',
    62: 'Zapisy i oceny nadal wskazują ten kurs, więc baza odmówi albo z CASCADE skasuje historię. Kolumna zakonczono ukryje go na liście do wyboru. Stare świadectwo dalej będzie miało nazwę kursu.',
    63: 'Powtórzyć nie może się para: 1/2026 raz, ale 1/2027 już można. Samo UNIQUE (numer) zabroniłoby numeru 1 w następnym roku, a UNIQUE (rok) pozwoliłoby na jedną fakturę rocznie.',
    64: 'Licznik bazy nie cofa się po ROLLBACK, żeby inni nie musieli czekać. Dla faktur to za mało. Użyj własnego licznika zmienianego w tej samej transakcji co faktura.',
    65: 'Ta para musi być unikalna: miejsce A1 na seansie o 18. Film i salę znajdziesz przez seans, więc ich nie powtarzaj. Klient to osobna informacja: ten sam może mieć kilka biletów.',
    66: 'Sam lekarz jako klucz dałby mu jedną wizytę w życiu, a sama data jedną wizytę dziennie w całej przychodni. Drugi UNIQUE, na pacjencie i godzinie, zatrzyma podwójną wizytę.',
    67: 'Osoby i role oraz role i uprawnienia, w obu miejscach „wiele do wielu”. Dzięki temu nowe uprawnienie roli dostają wszyscy naraz. Trzecia, osoby i uprawnienia, omijałaby role.',
    68: 'Między 10 a 20 jest miejsce na 15, więc przesunięcie zmienia jeden wiersz, a nie tysiąc. Po wielu zmianach miejsca zabraknie i wtedy numerujesz od nowa. Sortowania to nie przyspiesza.',
    69: 'Baza nie wie, kto jest zalogowany w aplikacji, bo widzi jedno wspólne konto. W Springu wypełnią je @CreatedBy i @LastModifiedDate. Pamiętaj, że widać tylko ostatnią zmianę, a nie całą historię.',
    70: 'Jeden wiersz to jedna zmiana: kto, kiedy, co i jaka była wartość. Logi znikają po kilku tygodniach, a kolumny stara1 i stara2 pamiętają najwyżej dwie zmiany.',
    71: 'Duże pliki powiększają bazę i każdą kopię zapasową, a i tak czyta się je w całości. W bazie wystarczy nazwa pliku. Wyjątkiem są małe dokumenty, które muszą powstać w jednej transakcji z wierszem.',
    72: 'Baza i sieć wożą wtedy tylko to, co widać na ekranie. Więcej RAM niczego by tu nie naprawiło. Osobna tabela 1:1 pomaga, gdy ktoś ciągle pisze SELECT *.',
    73: 'Raport za pięć lat musiałby łączyć pięć tabel, a w styczniu ktoś musi dodać nową. Rok to dana, więc niech będzie kolumną. Przy ogromnych tabelach użyj partycji: baza dzieli dane sama.',
    74: 'Przy każdym zapytaniu trzeba sprawdzać, jak to się pisze, więc praca idzie wolniej i łatwo o błąd. Wybierz jedną zasadę i zapisz ją w projekcie. Długość nazw jest mniej ważna.',
    75: 'Podczas wdrożenia stara i nowa wersja działają jednocześnie, a każda szuka swojej nazwy. Zwykły ALTER zatrzyma jedną z nich, także w nocy. Kilka małych kroków pozwala się wycofać.',
    76: 'Klucz (klient, produkt) nie wpuści drugiego wiersza, więc zwiększasz liczbę jednym poleceniem. Dwa wiersze pokażą te same kalosze dwa razy. Kliknięcie to nie błąd klienta, tylko zwykła prośba.',
    77: 'Para mówi: na to pytanie ta osoba odpowiada raz. Klucz z trzech kolumn pozwoliłby zagłosować na każdą odpowiedź po razie. Sam (osoba) pozwoliłby odpowiedzieć tylko na jedno pytanie w ankiecie.',
    78: 'Jeden ekran może zapisać klienta, adres i zgodę do trzech tabel, a inny pokazać z nich tylko dwa pola. Ekrany zmieniają się co miesiąc. Rzeczy, które opisują tabele, znacznie rzadziej.',
    79: 'Baza widzi wtedy jeden tag, a UNIQUE pilnuje, żeby drugi nie powstał. Oryginalny zapis możesz trzymać obok, do pokazania. Zamiana przy każdym SELECT jest wolna i łatwo o niej zapomnieć.',
    80: 'Z jednego tekstu trudno wyjąć miasto, bo każdy pisze go inaczej. Dziel na tyle części, ile naprawdę używasz osobno. Jeśli tylko pokazujesz adres w całości, jedno pole wystarczy.',
    81: 'Sortowanie po nazwisku i zwrot „Dzień dobry, Alu” wymagają dwóch pól. Nie każdy na świecie ma jednak taki podział, więc nie zmuszaj do nazwiska. Zacznij od pytania, co z tym zrobisz.',
    82: 'Często okazuje się, że do niczego. Nie zbieraj danych, których nie używasz: nie wyciekną i nie trzeba ich chronić. Jeśli chodzi tylko o zwrot grzecznościowy, zapytaj wprost o niego.',
    83: 'Zapis na kurs ma datę, ocenę i można go anulować, więc to osobna rzecz, a nie tylko połączenie. uczniowie_kursy też jest poprawne, dopóki to sama para.',
    84: 'Para od razu pilnuje, żeby nic się nie powtórzyło. Osobne id przydaje się, gdy inna tabela wskazuje na ten wiersz, np. reklamacja na pozycję. Nadal potrzebujesz wtedy UNIQUE na parze.',
    85: 'Indeks jest ułożony najpierw według ucznia, jak książka telefoniczna według nazwisk. Szukanie samego kursu wymaga przejrzenia całości. Pomoże drugi indeks, zaczynający się od kurs_id.',
    86: 'Za rok nikt nie pamięta, czym było 7, a w raporcie zobaczysz samą liczbę. Komentarz w kodzie nie pomoże komuś, kto patrzy w DBeaver. Tekst zajmuje trochę więcej miejsca i zwykle warto.',
    87: 'Nowa kolumna to wtedy tysiące zmian, a pytanie o wszystkich klientów tysiące zapytań. Wystarczy kolumna klient_id z indeksem. Bazy nie mają limitu dziesięciu tabel, kłopotem jest praca.',
    88: 'Firma ma NIP i osoby kontaktowe, a człowiek nazwisko. Jedna tabela pomiesza je i połowa pól będzie pusta. Większość złych schematów zaczyna się od niejasnych słów, a nie od SQL.',
    89: 'Dobra nazwa nie potrzebuje opisu, a COMMENT ON COLUMN widać w DBeaver obok kolumny. Domysł i pamięć szefa znikają razem z ludźmi. Typ BOOLEAN powie tylko, że to tak lub nie.',
    90: 'Dziś to jeden skrypt, a za rok miliony wierszy, raporty i programy, które na tym polegają. Tuż przed wdrożeniem nie ma czasu na sprawdzenie. Dlatego próbuj układu na przykładach od razu.',
    91: 'Czy miejsca są numerowane? Czy są zniżki? Czy bilet można zwrócić? Od tego zależy układ. Kto od razu pisze CREATE TABLE, projektuje własne wyobrażenie, a nie system rozmówcy.',
    92: 'Dodaj, że cechy pary, np. liczba sztuk, też tam trafiają, a klucz z pary zatrzyma powtórki. Dwa klucze na krzyż pozwalają każdej stronie wskazać tylko jeden wiersz.',
    93: 'Przykłady: cena w zamówieniu, bo opisuje dzień zakupu, i licznik komentarzy, gdy liczenie było zmierzone i za wolne. Lenistwo przy pisaniu JOIN kończy się dwiema wersjami prawdy.',
    94: 'Jeden klucz obcy pozwala wskazać tylko jeden wiersz, więc „wiele” z drugiej strony się nie zmieści. Potrzebna jest tabela pośrednia. Pozostałe trzy zdania są prawdziwe.',
    95: 'To dwa błędy, które najtrudniej potem naprawić. Potem szukaj brakujących UNIQUE: jaka para nie może się powtórzyć? Wielkość liter i kolejność w pliku niczego nie psują.',
    96: 'LIKE \'%1%\' szuka znaku, a nie numeru, więc łapie też 12 i 21. Zły indeks zmieniłby szybkość, a nie wynik. Pomoże tabela pośrednia, a nie sprytniejszy wzorzec.',
    97: 'Sprawdzenie w kodzie przegrywa, gdy dwie osoby klikną naraz: obie zobaczyły wolny pokój. Rzadkość to typowy znak takiego błędu. Potrzebny jest UNIQUE na pokój i noc albo EXCLUDE.',
    98: 'Najpierw trzeba wiedzieć, o czym mowa, potem ile czego jest i co nie może się powtórzyć. Indeksy przychodzą na końcu. Zmiana na kartce trwa minutę, a w działającej bazie tydzień.',
    99: 'Każdy rozmiar ma własną liczbę sztuk i łatwo dodać kolejny. Kolumny rozmiar38–40 trzeba zmieniać przy każdym nowym, a z tekstu nie odczytasz, ile zostało par w 39.',
    100: 'Liczba tabel nie jest celem: czasem wystarczą dwie, a czasem trzeba dziesięciu. Każda powinna opisywać jedną rzecz. W następnej lekcji dobierzesz typy do kolumn.',
  },
};

module.exports.nowe = [
  { po: 8, h: 'Prześledź to sam: jedno pytanie, dwa układy', t: 'Te same trzy produkty zapisujemy raz z listą kategorii w komórce, a raz w osobnej tabeli. Potem pytamy o kategorię 1.\n\n1. **Lista w tekście.** `LIKE \'%1%\'` szuka znaku, a nie numeru. Trapery są tylko w kategorii 12, a i tak trafiają do wyniku.\n2. **Nieistniejąca kategoria.** W tekście można zapisać 999 i nikt nie zaprotestuje.\n3. **Osobna tabela.** Porównujemy liczby, więc wynik jest dokładny.\n4. **Klucz obcy** odrzuca kategorię 999.\n5. **Klucz z dwóch kolumn** odrzuca tę samą parę wpisaną drugi raz.\n\nDrugi układ wymaga jednej tabeli więcej. W zamian baza sama pilnuje trzech rzeczy, o których w pierwszym musi pamiętać każdy programista.', k: String.raw`import java.sql.*;

static List<String> lista(Statement s, String sql) throws SQLException {
    List<String> wynik = new ArrayList<>();
    try (ResultSet r = s.executeQuery(sql)) {
        while (r.next()) wynik.add(r.getString(1));
    }
    return wynik;
}

static String sprobuj(Statement s, String sql) {
    try {
        return "zmienione wiersze: " + s.executeUpdate(sql);
    } catch (SQLException e) {
        return "odmowa " + e.getSQLState();
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:uklad"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE zle (nazwa VARCHAR(40), kategorie VARCHAR(40))");
    s.execute("INSERT INTO zle VALUES ('kalosze', '1,7'), ('trapery', '12'), ('klapki', '3')");
    System.out.println("lista w tekście: "
            + lista(s, "SELECT nazwa FROM zle WHERE kategorie LIKE '%1%' ORDER BY nazwa"));
    System.out.println("kategoria 999: " + sprobuj(s, "UPDATE zle SET kategorie = '999' WHERE nazwa = 'klapki'"));

    s.execute("CREATE TABLE kategorie (id INT PRIMARY KEY)");
    s.execute("INSERT INTO kategorie VALUES (1), (3), (7), (12)");
    s.execute("""
            CREATE TABLE produkty_kategorie (
                produkt VARCHAR(40), kategoria_id INT REFERENCES kategorie (id),
                PRIMARY KEY (produkt, kategoria_id))""");
    s.execute("INSERT INTO produkty_kategorie VALUES ('kalosze', 1), ('kalosze', 7), ('trapery', 12), ('klapki', 3)");
    System.out.println("osobna tabela: "
            + lista(s, "SELECT produkt FROM produkty_kategorie WHERE kategoria_id = 1"));
    System.out.println("kategoria 999: " + sprobuj(s, "INSERT INTO produkty_kategorie VALUES ('klapki', 999)"));
    System.out.println("ta sama para:  " + sprobuj(s, "INSERT INTO produkty_kategorie VALUES ('kalosze', 1)"));
}
// lista w tekście: [kalosze, trapery]
// kategoria 999: zmienione wiersze: 1
// osobna tabela: [kalosze]
// kategoria 999: odmowa 23506
// ta sama para:  odmowa 23505`,
    grafika: { plik: 't-zdania', svg: ['tabele', { title: 'Od zdania do tabeli', alt: 'Tabela pięciu zdań klienta i decyzji. Gość ma jedną datę urodzenia, więc kolumna. Gość może mieć kilka telefonów, więc osobna tabela. Pokój ma jeden paszport techniczny, więc klucz obcy z UNIQUE. Gość ma wiele rezerwacji, więc klucz obcy w rezerwacji. Rezerwacja ma wiele usług, a usługa wiele rezerwacji, więc tabela pośrednia.', note: 'Pytaj w obie strony: ile może być po jednej i po drugiej?', tables: [{ name: 'Zdania klienta hotelu', cols: ['zdanie', 'ile', 'decyzja'], rows: [['gość ma datę urodzenia', 'jedna', 'kolumna'], ['gość ma telefony', 'kilka', 'osobna tabela'], ['pokój ma paszport techniczny', '1 : 1', 'klucz obcy i UNIQUE'], ['gość robi rezerwacje', '1 : wiele', 'klucz obcy w rezerwacji'], ['rezerwacje mają usługi', 'wiele : wiele', 'tabela pośrednia']], cell: { '0,2': 'ok', '1,2': 'net', '2,2': 'host', '3,2': 'net', '4,2': 'vio' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: hotel bez kolizji', t: 'Klient mówi: „Gość rezerwuje pokój na kilka nocy. Nie może być dwóch gości w jednym pokoju tej samej nocy”. Ostatnie zdanie jest najważniejsze i to z niego wynika układ tabel.\n\n1. **Rzeczy**: pokój, rezerwacja i noc. Noc dostaje własną tabelę, bo to ona nie może się powtórzyć.\n2. **`PRIMARY KEY (pokoj, noc)`** zapisuje zdanie klienta w języku bazy. Kolizja jest niemożliwa, nawet gdy dwie osoby klikną naraz.\n3. **Cała rezerwacja albo nic.** Gdy trzecia noc jest zajęta, dwie pierwsze też trzeba oddać. Dlatego zapis jest w transakcji. Dokładnie omówi ją osobna lekcja.\n4. **Dzień wyjazdu** nie jest nocą. Pobyt od 1 do 3 maja to dwie noce, więc kolejny gość może przyjechać 3 maja.\n5. **Wolne pokoje** znajdujesz jednym pytaniem.', k: String.raw`import java.sql.*;

static boolean rezerwuj(Connection c, String gosc, int pokoj, LocalDate od, LocalDate wyjazd) throws SQLException {
    c.setAutoCommit(false);                                    // wszystkie noce albo żadna
    try (PreparedStatement p = c.prepareStatement("INSERT INTO noce (pokoj, noc, gosc) VALUES (?, ?, ?)")) {
        for (LocalDate noc : od.datesUntil(wyjazd).toList()) {  // bez dnia wyjazdu
            p.setInt(1, pokoj);
            p.setObject(2, noc);
            p.setString(3, gosc);
            p.executeUpdate();
        }
        c.commit();
        return true;
    } catch (SQLException e) {
        c.rollback();
        if ("23505".equals(e.getSQLState())) return false;     // ta noc jest zajęta
        throw e;
    } finally {
        c.setAutoCommit(true);
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:hotel"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE pokoje (nr INT PRIMARY KEY)");
    s.execute("INSERT INTO pokoje VALUES (1), (2)");
    s.execute("""
            CREATE TABLE noce (
                pokoj INT NOT NULL REFERENCES pokoje (nr),
                noc   DATE NOT NULL,
                gosc  VARCHAR(50) NOT NULL,
                PRIMARY KEY (pokoj, noc))""");
    LocalDate maj = LocalDate.of(2026, 5, 1);
    System.out.println("Ala 1-3 maja:  " + rezerwuj(c, "Ala", 1, maj, maj.plusDays(2)));
    System.out.println("Olek 3-5 maja: " + rezerwuj(c, "Olek", 1, maj.plusDays(2), maj.plusDays(4)));
    System.out.println("Ewa 4-7 maja:  " + rezerwuj(c, "Ewa", 1, maj.plusDays(3), maj.plusDays(6)));

    try (ResultSet r = s.executeQuery("SELECT noc, gosc FROM noce WHERE pokoj = 1 ORDER BY noc")) {
        while (r.next()) System.out.println("  " + r.getObject("noc", LocalDate.class) + " " + r.getString("gosc"));
    }
    try (ResultSet r = s.executeQuery("""
            SELECT nr FROM pokoje p WHERE NOT EXISTS (
                SELECT 1 FROM noce n WHERE n.pokoj = p.nr AND n.noc >= '2026-05-04' AND n.noc < '2026-05-07')""")) {
        while (r.next()) System.out.println("dla Ewy wolny pokój " + r.getInt("nr"));
    }
}
// Ala 1-3 maja:  true
// Olek 3-5 maja: true
// Ewa 4-7 maja:  false
//   2026-05-01 Ala
//   2026-05-02 Ala
//   2026-05-03 Olek
//   2026-05-04 Olek
// dla Ewy wolny pokój 2` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Szukasz 1, wychodzi też 12.** Lista numerów siedzi w jednej komórce.\n- **Trzeba dodać kolumnę `telefon4`.** To miała być osobna tabela.\n- **Zmiana ceny zmieniła stare faktury.** Brakuje ceny zapisanej w dniu zakupu.\n- **Zdjęcia za każdym razem w innej kolejności.** Brakuje kolumny `kolejnosc` i `ORDER BY`.\n- **`syntax error at or near "order"`.** Tabela ma nazwę zajętą przez SQL.\n- **Dwie osoby w jednym pokoju.** Tego zakazu nie zapisano w żadnym kluczu.\n- **Połowa kolumn w wierszu jest pusta.** W jednej tabeli mieszkają dwie różne rzeczy.' },
];
