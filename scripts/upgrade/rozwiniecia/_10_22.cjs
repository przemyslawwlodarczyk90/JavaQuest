// 10/22 Stronicowanie w JDBC: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Sklep ma milion towarów, a ekran mieści dwadzieścia. Nauczysz się pobierać dane po kawałku, bez gubienia i powtarzania wierszy. Poznasz też sposób, który nie zwalnia na dalekich stronach.\n\nPo tej lekcji będziesz umieć:\n\n- policzyć `OFFSET` i liczbę stron,\n- ustawić kolejność, która nie gubi wierszy przy remisach,\n- sprawdzić, czy jest następna strona, bez liczenia całej tabeli,\n- napisać keyset i dobrać do niego indeks.' },
    2: { t: '- **Numer strony:** `LIMIT 20 OFFSET 40`, czyli „pomiń 40, daj 20”. Można skoczyć do dowolnej strony. Wzór: `OFFSET = (strona − 1) × rozmiar`.\n- **Od ostatniego wiersza (keyset):** `WHERE id > 60 LIMIT 20`, czyli „daj 20 następnych po numerze 60”. Zawsze szybkie, ale tylko dalej lub wstecz.\n\nOba potrzebują stałej kolejności, czyli `ORDER BY`. Bez niego baza oddaje wiersze tak, jak jej wygodnie, i przy następnej prośbie może to zrobić inaczej.' },
    3: { t: '„Otwórz na stronie 300” wymaga przekartkowania, a gdy ktoś wyrwie kartkę z początku, numery się przesuną. Zakładka zawsze wskazuje miejsce, w którym skończyłeś. `OFFSET` to numer strony, a keyset to zakładka.\n\nZakładka ma też wadę: nie powie, na której jesteś stronie, i nie przeniesie cię od razu na trzysetną.' },
    4: { t: 'Strona 3 po 5 wierszy. Baza i tak czyta pominięte wiersze, tylko ich nie wysyła. Strona za końcem nie jest błędem, po prostu wraca pusta lista:' },
    5: { t: 'Sprawdź parametry i ustal górny limit rozmiaru, bo jedna prośba o milion wierszy zajmie pamięć i połączenie. `1L` jest ważne: w `int` strona 30 000 001 po 100 daje liczbę ujemną:' },
    6: { t: 'Liczenie wszystkich wierszy bywa drogie, bo baza musi obejrzeć każdy pasujący. Do przycisku „dalej” wystarczy poprosić o jeden wiersz więcej i go nie pokazać. `COUNT` zostaw tam, gdzie klient naprawdę potrzebuje liczby stron:' },
    7: { t: 'Ceny się powtarzają, więc zapamiętaj cenę i numer ostatniego wiersza. Sam warunek `cena > 20` pominąłby inne towary po 20 zł. Na H2 z 300 000 wierszy koniec listy przez `OFFSET` trwał ok. 11 ms, a tak ok. 0,2 ms:' },
    8: { t: 'Gdy ktoś doda wiersz na początku, `OFFSET` pokaże coś drugi raz. Gdy ktoś usunie, jeden wiersz przepadnie bez śladu. Keyset pyta o wartości, a nie o miejsce, więc taka zmiana mu nie szkodzi:' },
    9: { t: '- Spring Data: `Pageable`, `Page` (z liczbą wszystkich) i `Slice` (tylko „czy jest dalej”).\n- API: `?page=2&size=20` albo `?after=abc&limit=20`.\n- Przewijanie bez końca: prawie zawsze keyset.\n- Nocne zadania i eksport: porcje po numerze.\n- Rekrutacja: „czemu strona 50 000 działa wolno?”.' },
    10: { t: '- Brak `ORDER BY`: baza może oddać wiersze w dowolnej kolejności.\n- Sortowanie po cenie z remisami: ten sam towar na dwóch stronach. Dodaj `id` na końcu.\n- Brak limitu: `size=1000000`.\n- `JOIN` z pozycjami: `LIMIT` liczy wiersze złączenia, a nie zamówienia.\n- Inny filtr w liście niż w `COUNT`: puste strony na końcu.\n- `NULL` w kolumnie sortowania: keyset gubi takie wiersze.\n- Filtrowanie w Javie po pobraniu strony: dziurawe strony.\n- Spring liczy strony od 0, a ludzie od 1.' },
    11: { t: 'Sto towarów po 10 zł. Która dwudziestka jest pierwsza? Baza wybierze sama, osobno dla każdego zapytania. Towar może więc trafić na dwie strony albo na żadną:' },
    12: { t: 'Ostatnia kolumna sortowania ma być niepowtarzalna, wtedy żadne dwa wiersze nie są równe i jest tylko jedna możliwa kolejność. Klucz główny nadaje się zawsze:' },
    13: { t: '- Panel administratora, kilka tysięcy wierszy, skok do strony 7: `OFFSET`.\n- Lista bez końca, duża tabela, API dla programów: keyset.\n- Krótki słownik, np. województwa: bez stron.\n- Eksport całości: czytanie strumieniem albo keyset w pętli, nigdy `OFFSET`.\n- Zadanie, które zmienia czytane wiersze: zawsze po `id`, bo lista skraca się w trakcie.' },
    14: { t: 'Zawsze sortuj, a na końcu dodaj `id`. Ogranicz rozmiar strony. `OFFSET` jest prosty i pozwala skakać. Keyset nie zwalnia i nie gubi wierszy, gdy tabela się zmienia. Warunek, sortowanie i indeks muszą mówić o tych samych kolumnach w tej samej kolejności.' },
  },
  o: {
    1: { D: '[2, 4]' },
    13: { A: 'Bo bez niego LIMIT zgłosi błąd składni', D: 'Bo inaczej OFFSET liczy od końca' },
    14: { A: 'Większy LIMIT', C: 'Drugi raz tę samą cenę, ale malejąco' },
    15: { B: 'LIMIT wykonuje się przed ORDER BY', C: 'Sterownik wysyła do Javy także wcześniejsze strony', D: 'Indeks działa tylko na pierwszych 10 000 wierszy' },
    16: { A: 'Bo sterownik pamięta poprzednie strony', D: 'Bo nie potrzebuje ORDER BY' },
    17: { D: 'Pokazać poprzedniej strony' },
    18: { B: 'Pobranie wszystkich wpisów na start', C: 'OFFSET z większą stroną, żeby powtórek było mniej' },
    19: { C: 'Osobny COUNT dla każdej strony', D: 'Wczytanie wszystkiego do przeglądarki' },
    20: { A: 'Spełnić prośbę, bo LIMIT i tak ochroni bazę', D: 'Pobrać wszystko i wysłać w kilku odpowiedziach' },
    21: { A: 'Żeby zastąpić wiersz usunięty w trakcie', C: 'Żeby strony na siebie zachodziły i nic nie zginęło' },
    22: { A: 'Dodać LIMIT 1 na końcu zapytania z COUNT', B: 'Zamienić COUNT(*) na COUNT(1)' },
    23: { B: 'Z największego id', C: 'Z EXPLAIN dla SELECT z LIMIT', D: 'Z information_schema.tables' },
    24: { B: 'Slice jest posortowany, a Page nie', D: 'Page liczy od jednego, a Slice od zera' },
    25: { A: 'Pierwsza', D: 'Dwudziesta pierwsza' , C: 'Dwudziesta' },
    26: { A: 'Nic, bo hasła nie ma w odpowiedzi', C: 'Zapytanie zawsze skończy się błędem' },
    27: { C: 'Użył cache drugiego poziomu', D: 'Zmniejszył stronę, żeby zmieściła się w pamięci' },
    28: { D: 'JOIN z większym LIMIT, np. 200' },
    29: { A: 'Błąd składni SQL', D: 'Tylko pierwszą stronę' },
    30: { B: 'Przejść na ostatnią stronę nowego wyniku', C: 'Zostać na stronie 9 i pokazać pustą listę' },
    34: { B: 'Czas serwera i numer sesji', C: 'Całe zapytanie SQL' },
    35: { B: 'Bo adres nie przyjmuje przecinków', C: 'Bo Base64 szyfruje dane', D: 'Bo baza wymaga tekstu w WHERE' },
    36: { A: 'Tak, bo zobaczy dane innych klientów mimo WHERE', B: 'Nie, więc nie trzeba nic sprawdzać', D: 'Tak, bo kursor jest częścią tekstu SQL' },
    37: { C: 'Tak, ale zacznie od początku listy', D: 'Nie, zapytanie zgłosi błąd braku wiersza' },
    38: { A: 'Baza odrzuci zmianę ceny', B: 'Kursor sam przejdzie na nową cenę' },
    39: { B: 'OFFSET działa tylko do 10 000 wierszy', C: 'Każda strona otwiera nową transakcję i blokuje tabelę', D: 'LIMIT nie działa bez COUNT' },
    40: { A: 'Zapytanie z LIMIT', D: 'Kursor podany w adresie' },
    41: { A: 'Przetworzy każdy wiersz dwa razy', D: 'Zatrzyma się na błędzie blokady' },
    42: { A: 'Usunięcie wiersza', B: 'Pominięcie wszystkich wierszy przed nim', C: 'Zakleszczenie z samym sobą' },
    43: { D: 'Osobny COUNT w każdej kopii' , C: 'ORDER BY RANDOM()' },
    45: { A: 'Zawsze OFFSET, bo pozwala skakać', D: 'Żaden, lepiej pobrać całość i dzielić w Javie' },
    46: { A: 'COUNT pomija nowe wiersze do końca dnia', B: 'Lista pomija wiersze z NULL', C: 'LIMIT zmienia wynik COUNT' },
    47: { B: 'Błąd 404, bo nic nie znaleziono', C: 'Jedną stronę z pustym wierszem', D: 'Komunikat o awarii bazy' },
    48: { A: '500, bo OFFSET jest za duży', D: 'Ostatnia strona bez żadnej informacji' },
    49: { A: 'Baza nie użyje wtedy indeksu', C: 'Wynik będzie posortowany jak tekst' },
    50: { A: 'SKIP 40 TAKE 20', B: 'LIMIT 20, 40', C: 'ROWNUM BETWEEN 20 AND 40' },
    51: { C: 'Przeczytać 20 wierszy i je posortować', D: 'Odmówić, bo brakuje indeksu', B: 'Przeczytać tylko pierwszy blok tabeli' },
    52: { A: 'Za mały LIMIT', B: 'Statystyki są zbyt świeże', D: 'Tak wygląda każde zapytanie z LIMIT' },
    53: { A: 'Bo numer strony nie mieści się w int', C: 'Bo baza ma limit 5000 stron', D: 'Bo wyszukiwanie nie potrzebuje indeksu' },
    54: { A: 'Bo SQL nie zna większych liczb', B: 'Bo dalej kolejność przestaje być stała' },
    55: { D: 'Zawsze błąd, bo prośby się wykluczają' , C: 'Zawsze tę, o którą poproszono jako ostatnią' },
    56: { A: 'Brak pola items', B: 'Kod 404', D: 'Mniej elementów niż zwykle' },
    57: { A: 'Zakleszczenie, skrócić transakcję', D: 'Brak ORDER BY, dodać id' },
    58: { A: 'Dodać DISTINCT', B: 'Zmniejszyć stronę do pięciu wierszy', C: 'Dodać indeks na opis' },
    59: { B: 'Większy rozmiar strony', C: 'Keyset zamiast OFFSET', D: 'COUNT przed każdą prośbą' },
    60: { A: 'Od długości nazwy', B: 'Od kolejności dodania', D: 'Od ustawień językowych przeglądarki' },
    61: { A: 'Java sortuje inaczej liczby niż baza', C: 'Drugie sortowanie zmieni liczbę wierszy', D: 'Nic, wynik jest taki sam, tylko wolniej' },
    62: { B: 'COUNT będzie mniejszy niż lista', C: 'Baza użyje indeksu na złej kolumnie' },
    63: { C: 'W HAVING po policzeniu', D: 'W ORDER BY, żeby swoje były pierwsze' },
    64: { D: 'Nie, UPDATE zawsze zmienia całą tabelę' },
    65: { A: 'Literówki w nazwie tabeli', C: 'Złego typu kolumny', D: 'Braku ORDER BY w składni' },
    66: { A: 'Jeden wiersz w tabeli', C: 'Pusta tabela i strona 1' },
    67: { D: 'Tak, ale posortowane po odległości od biegunów' },
    69: { A: 'Gdy daty są z różnych lat', C: 'Gdy sortowanie jest malejące', D: 'Gdy ktoś doda wpis z późniejszą datą' },
    70: { A: 'Nic, sekundy wystarczą', B: 'Baza zaokrągli czas w kolumnie', C: 'Kursor skończy się błędem typu' },
    71: { B: 'Pobranie następnej strony', D: 'Zamianę numeru strony na OFFSET' },
    72: { A: 'JSON nie obsługuje typów ogólnych', B: 'Lista zostanie wysłana bez sortowania', D: 'Klient dostanie tylko liczby stron' },
    73: { A: 'Bo L przyspiesza mnożenie', C: 'Bo setInt nie przyjmie wyniku typu int', D: 'Bo strony liczy się od zera' },
    74: { A: 'Z zaokrąglenia w dół zamiast w górę', B: 'Z ujemnego OFFSET', C: 'Ze zbyt dużego rozmiaru strony' },
    75: { B: 'Druga strona wyniku', C: 'Sortowanie po stałej 2, czyli żadne', D: 'Sortowanie po dwóch pierwszych kolumnach' },
    76: { D: 'Nie, bo LIMIT nie może się zmieniać między zapytaniami' },
    77: { C: 'Zwiększyć rozmiar strony', D: 'Usunąć ORDER BY' },
    78: { B: 'Sortowanie staje się zbędne' },
    79: { B: 'Zmienić znaczenie page na kursor', C: 'Usunąć page i podnieść numer wersji programu', D: 'Zamieniać numer strony na kursor w przeglądarce' },
    80: { A: 'Średnią równą 450 ms', D: 'Skok liczby błędów 500' },
    81: { A: 'Oddawać mu kod 500', C: 'Zwiększyć size do 40 000', D: 'Dodać COUNT do każdej strony' },
    82: { A: 'Nie da się jej użyć w transakcji', B: 'Nie wolno w niej użyć ORDER BY', C: 'Blokuje tabelę do końca programu' },
    85: { C: 'Baza zgłasza błąd przy porównaniu z NULL', D: 'Indeks nie może zawierać NULL w żadnej bazie' },
    86: { C: 'Użyć LIMIT -20' },
    87: { B: 'Lista będzie nieposortowana', C: 'Każda strona wymaga dwóch połączeń', D: 'Klient zobaczy cudze wiersze' },
    88: { A: 'Numer strony', D: 'Liczbę wierszy w tabeli' },
    89: { A: 'Długość opisu', C: 'Drugi raz trafność, malejąco', D: 'RANDOM()' },
    90: { B: 'Tak, bo OFFSET pamięta wiersze z pierwszej prośby', C: 'Nie, bo adresu z parametrem nie da się zapisać' },
    91: { D: 'Jedno na każdą kolumnę sortowania' },
    92: { A: 'Nazwę indeksu', B: 'Rozmiar strony', D: 'Drugi JOIN FETCH' },
    94: { A: 'Bo numer jest zaszyfrowany w kursorze', B: 'Bo baza zaokrągla OFFSET' },
    95: { D: 'Nie, bo LIMIT oznacza „mniej więcej”' },
    97: { A: 'Zwiększyć limit czasu zapytania', C: 'Zwiększyć pulę połączeń', D: 'Dodać COUNT, żeby znać liczbę stron' },
    98: { A: 'Duża strona, DISTINCT i COUNT po każdym kliknięciu' },
    99: { B: 'Brak COUNT przy liście', C: 'Dwa indeksy na tabeli', D: 'Za krótki LIMIT' },
    100: { D: 'Każde zapytanie z LIMIT potrzebuje COUNT' },
  },
  w: {
    1: 'OFFSET 2 pomija numery 1 i 2, a LIMIT 2 oddaje dwa następne. [1, 2] to pierwsza strona, z OFFSET 0. Dla strony drugiej wzór daje (2 − 1) × 2 = 2.',
    2: 'Wierszy jest pięć, a pomijamy dziesięć, więc nic nie zostaje. To nie jest błąd bazy: pętla while po prostu ani razu nie ruszy. Pustej listy nie myl z null.',
    3: 'Najtańsze są 2 i 4 (po 10), a z remisu pierwszy wychodzi mniejszy numer. Potem 1 i 5 po 20, więc trzeci jest 1. Bez id w ORDER BY baza mogłaby oddać też 4 przed 2.',
    4: 'Pary porównuje się jak słowa: najpierw cena, a przy remisie numer. (10, 4) jest większa od (10, 2), a dalej idzie (20, 1). Towar 5 też ma 20, ale większy numer.',
    5: 'Towar 4 też kosztuje 10, więc warunek cena > 10 go pominął i klient nigdy go nie zobaczy. Zamiana na >= pokazałaby 2 jeszcze raz. Pomaga dopiero para (cena, id).',
    6: 'Dodanie size − 1 zaokrągla w górę: 27 / 5 = 5. Zwykłe 23 / 5 dałoby 4 i ostatnie 3 wiersze nie miałyby swojej strony. Dla równych 25 wierszy wzór nadal daje 5.',
    7: '23 / 5 to dzielenie liczb całkowitych, więc daje 4 jeszcze przed ceil, a ceil oddaje double, stąd 4.0. Trzeba dzielić przez liczbę typu double albo użyć wzoru bez ułamków.',
    8: 'Poprosiliśmy o 3 wiersze i tyle przyszło, choć strona ma 2, więc coś jest dalej. COUNT nie był potrzebny. Trzeciego wiersza nie pokazujesz, bo należy do następnej strony.',
    9: '3 miliardy nie mieszczą się w int, więc wynik zawija się do -1294967296 bez żadnego ostrzeżenia. Baza odrzuci ujemny OFFSET. Zapisz (page - 1L) * size.',
    10: 'Zamówienie 1 ma trzy pozycje, więc po złączeniu zajmuje trzy wiersze, a LIMIT liczy wiersze. Najpierw wybierz stronę zamówień w podzapytaniu, a potem dołącz pozycje.',
    11: 'Zostały 2, 3, 4, 5. OFFSET 2 pomija 2 i 3, a trójki klient jeszcze nie widział, bo pierwsza strona miała 1 i 2. Keyset z id > 2 zacząłby od 3.',
    12: 'COUNT(*) OVER () liczy wszystkie wiersze przed LIMIT, więc przy każdym stoi 5. Gdy strona jest za końcem, nie ma żadnego wiersza i liczby też nie poznasz.',
    13: 'Na małej tabeli zwykle „działa”, bo baza czyta po kolei. Zmieni się po UPDATE, sprzątaniu albo przy innym planie. LIMIT bez ORDER BY jest poprawny, więc żaden błąd nie ostrzeże.',
    14: 'Remis musi coś rozstrzygnąć, inaczej towar może trafić na dwie strony albo na żadną. DISTINCT działa w jednym zapytaniu i nie wie, co było na poprzedniej stronie.',
    15: 'Indeks pomaga w kolejności, ale milion wpisów i tak trzeba przejść i odrzucić. Do Javy trafia tylko 20 wierszy, więc w sieci tego nie widać: czas ucieka w bazie.',
    16: 'Potrzebny jest indeks w tej samej kolejności co ORDER BY. W naszym pomiarze na H2 (300 000 wierszy) OFFSET na końcu tabeli trwał ok. 15 ms, a keyset ok. 0,1 ms.',
    17: 'Zna tylko ostatni pokazany wiersz, a nie wie, od czego zaczyna się strona 37. Wstecz się da: odwróć warunek i sortowanie. Do skoków zostaje OFFSET albo filtr, np. po dacie.',
    18: 'Przy OFFSET każdy nowy wpis spycha listę o jeden i klient widzi powtórki. Keyset pyta o wpisy starsze niż ostatni pokazany, więc nowe na górze go nie obchodzą.',
    19: 'Przy małej tabeli koszt pomijania jest niezauważalny, a numery stron są wygodne. Keyset byłby tu nawet gorszy, bo nie umie skoczyć do strony 7.',
    20: 'Bez limitu jedna prośba zajmie pamięć i połączenie. LIMIT 1000000 niczego nie ochroni, bo sam na to pozwala. Opisz maksimum w dokumentacji API, żeby nikt nie był zaskoczony.',
    21: 'Dodatkowego wiersza nie pokazujesz, liczy się tylko to, czy przyszedł. Do przycisku „dalej” to wystarcza, a baza nie musi oglądać reszty tabeli.',
    22: 'Mało kto potrzebuje dokładnej liczby. COUNT z podzapytania z LIMIT 1001 kończy się wcześnie: u nas 0,4 ms zamiast 21 ms. LIMIT 1 obok COUNT nic nie da, a COUNT(1) liczy to samo.',
    23: 'To szacunek odświeżany przez ANALYZE i autovacuum. Wystarczy do napisu „około 2 mln”, ale nie działa z filtrem. Największe id zawyża, bo liczy też usunięte i cofnięte numery.',
    24: 'Page wykonuje dodatkowe zapytanie COUNT, więc zna liczbę stron. Slice pobiera o jeden wiersz więcej i tyle mu wystarcza. Sortowanie i numerację od zera mają takie same.',
    25: 'Spring liczy od zera, więc 1 to druga strona, a pierwszą jest 0. Zamieniaj numery w jednym miejscu, najlepiej w kontrolerze, bo inaczej ktoś odejmie jeden dwa razy.',
    26: 'Zakładając konta z własnym hasłem i patrząc, gdzie lądują na liście, można zgadywać cudze. Sortuj tylko po kolumnach z listy dozwolonych. O tym jest następna lekcja.',
    27: 'JOIN FETCH kolekcji powiela wiersze, więc LIMIT w bazie uciąłby zamówienie w połowie. Hibernate czyta więc całość. Pobierz najpierw stronę numerów, a potem obiekty z IN.',
    28: 'LIMIT działa na wiersze wyniku, więc trzeba go użyć, zanim pozycje je powielą. DISTINCT w Javie usunie powtórki, ale zostanie mniej zamówień, niż miało być.',
    29: 'COUNT liczy także wiersze, których lista nie pokaże, więc stron wychodzi za dużo. Trzymaj warunek w jednej zmiennej i użyj jej w obu zapytaniach.',
    30: 'Nowy wynik może mieć mniej stron, a pusta strona 9 wygląda jak brak wyników. Klient pomyśli, że nic nie znaleziono. To samo zrób po zmianie sortowania.',
    31: 'Kolejność kolumn w indeksie musi pasować do sortowania. Wtedy baza wchodzi w jedno miejsce i czyta dalej po kolei. Przy (id, cena) ceny są rozrzucone, więc zostaje sortowanie całości.',
    32: 'Najpierw kolumna z równością, potem kolumny sortowania. Baza znajdzie kategorię i czyta ją już po kolei, aż zbierze stronę. Przy (cena, id, kategoria) musiałaby przeglądać też inne kategorie.',
    33: 'cena < ? OR (cena = ? AND id > ?). Porównanie par zakłada ten sam kierunek w obu kolumnach: u nas zgubiło towar 5. Najprościej sortować obie w tę samą stronę.',
    34: 'Np. cena i id: z nich powstaje warunek WHERE następnej strony. Numer strony do niczego się nie przyda. Przy zmianie sortowania stary kursor traci ważność.',
    35: 'Możesz potem zmienić zawartość, a nikt jej nie rozbiera na części. Base64 to nie szyfr: odczyta go każdy, więc nie wkładaj tam tajemnic. Jeśli trzeba, dodaj podpis.',
    36: 'Najwyżej zobaczy inną część swojej listy. Warunek klient = ? bierze się z sesji, a nie z kursora. Kursor, którego nie da się odczytać, kończy się kodem 400.',
    37: 'Warunek id > 57 ma sens także wtedy, gdy numeru 57 już nie ma. Keyset niczego nie szuka po numerze, tylko bierze większe. To jego przewaga nad OFFSET, który by się przesunął.',
    38: 'Przeskoczył w inne miejsce listy: przed kursor albo za niego. Keyset chroni przed dodawaniem i usuwaniem, ale nie przed zmianą sortowanej wartości. Gdy to ważne, sortuj po id.',
    39: 'Łączna praca rośnie z kwadratem liczby stron. U nas 100 000 wierszy porcjami po 1000 zajęło 306 ms, a przez keyset 36 ms. Można też czytać jeden wynik strumieniem.',
    40: 'Inaczej sterownik i tak wczyta cały wynik do pamięci, bo kursor w PostgreSQL żyje tylko w transakcji. Ustawienie nie zgłosi błędu, po prostu nie zadziała.',
    41: 'Po zmianie statusu wiersze znikają z wyniku, a OFFSET pomija następne. U nas z 20 wierszy zostało 10 nietkniętych. Zawsze bierz pierwszą porcję albo idź po id.',
    42: 'Zadanie nic nie zmienia, więc ten sam wiersz wraca na początek porcji. Oznacz go jako BŁĄD z liczbą prób albo idź dalej po id. Pętla powinna też mieć limit.',
    43: 'Druga kopia pominie wiersze zablokowane przez pierwszą i weźmie następne: u nas jedna dostała 1, 2, 3, a druga 4, 5, 6. Bez SKIP LOCKED czekałaby na pierwszą.',
    44: 'Każde zapytanie losuje od nowa, więc druga strona nie wie o pierwszej. W 200 próbach prawie zawsze coś się powtórzyło. Zapisz wylosowaną kolejność albo losuj raz na sesję.',
    45: 'Powiedz o koszcie pomijania, przesuwaniu się stron i potrzebnym indeksie. Dobra odpowiedź zaczyna się od pytania o wielkość listy i o to, czy ktoś skacze po stronach.',
    46: 'Każde zapytanie widzi stan ze swojej chwili. Dla ekranu to drobiazg. Dla raportu użyj jednej transakcji REPEATABLE READ albo COUNT(*) OVER () w tym samym zapytaniu.',
    47: 'Lista istnieje, tylko nic w niej nie ma, więc API oddaje 200 i pustą tablicę. 404 pasuje do konkretnego towaru, którego brak. Pasek stron po prostu ukryj.',
    48: 'Klient zobaczy, że przesadził, i wie, ile stron jest. Baza nie zgłosi żadnego błędu, więc 500 nie ma skąd się wziąć. Ważne, żeby robić tak samo w całym API.',
    49: 'Zamień tekst na int i podaj przez setInt. LIMIT przyjmuje parametr tak samo jak WHERE. Samo parsowanie na int też zatrzyma obcy tekst, ale znaku zapytania nie zapomnisz.',
    50: 'To zapis ze standardu SQL. PostgreSQL i H2 też go rozumieją, więc nadaje się do przenośnego kodu. SQL Server wymaga przy nim ORDER BY. LIMIT to skrót spoza standardu.',
    51: 'Najtańszy towar może być w ostatnim wierszu, więc trzeba obejrzeć wszystkie. U nas 39 ms bez indeksu i 0,1 ms z indeksem. Dlatego nawet pierwsza strona bywa wolna.',
    52: 'Baza czyta i układa wszystko, żeby na końcu oddać 20 wierszy. Z dobrym indeksem Sort znika, a czytany jest tylko potrzebny kawałek. Samego LIMIT nie trzeba zmieniać.',
    53: 'Człowiek, który doszedł do strony 5000, naprawdę szuka czegoś konkretnego. Dobry filtr skraca listę, więc rozwiązuje też kłopot z wydajnością.',
    54: 'SQL przyjmie większą liczbę, tylko baza będzie długo pomijać. Limit chroni przed robotami i pomyłkami. Do głębokiego czytania takie API proponują kursor.',
    55: 'Odpowiedzi mogą się wyprzedzić, bo każda idzie osobno, i starsza nadpisze nowszą. Przeglądarka powinna anulować starą prośbę (AbortController) albo pominąć jej wynik.',
    56: 'Klient pyta, dopóki next istnieje, i nie musi niczego liczyć. Krótsza strona nie jest dowodem końca, bo API mogło odsiać część wierszy po pobraniu.',
    57: 'Jedno zapytanie o listę i po jednym na wiersz. Strona ogranicza szkody do 20, ale to nadal 21 podróży zamiast 1–2. Większa pula tylko przykryje objaw.',
    58: 'Długi opis jedzie przez sieć i do pamięci, choć nikt go nie pokaże. Gdy wszystkie kolumny są w indeksie, baza w ogóle nie zagląda do tabeli.',
    59: 'Nawet 10 sekund zapamiętania zamienia tysiąc zapytań w sześć na minutę. Pamiętaj o osobnym wpisie dla każdego filtra. Keyset pierwszej strony nie przyspieszy, bo tam nic się nie pomija.',
    60: 'Zwykłe porównanie kodów stawia „żaba” po „zupa” i wielkie litery przed małymi. Dla polskiego ustaw np. pl-PL. Sortowanie w Javie i w bazie może dać inny wynik.',
    61: 'Najtańszy towar może być na stronie 8, a klient zobaczy najtańszy z tej dwudziestki. Baza musi sortować wszystko, zanim zadziała LIMIT. Drugie sortowanie niczego już nie naprawi.',
    62: 'LIMIT zadziałał wcześniej, na wierszach bez filtra. Warunek musi być w WHERE, zanim baza policzy stronę. Pusta strona w środku listy wygląda dla klienta jak koniec.',
    63: 'Sprawdzany po pobraniu dawałby dziurawe strony, a COUNT bez niego zdradziłby liczbę cudzych zamówień. ORDER BY niczego nie ukrywa, tylko przestawia.',
    64: 'Powtarzaj, aż zmieni 0 wierszy, i zatwierdzaj każdą porcję osobno. Krótkie porcje nie trzymają długo blokad. MySQL pozwala na LIMIT wprost w UPDATE, PostgreSQL nie.',
    65: 'Trzy wiersze mieszczą się na jednej stronie, więc druga nigdy nie powstaje. Weź liczbę, która daje stronę pełną, niepełną i pustą, np. 23 po 5.',
    66: 'Każdy wiersz powinien wystąpić dokładnie raz. Przy różnych cenach remisów nie ma, więc nie ma czego wykryć. Mała tabela bywa „grzeczna”, więc sprawdź też, że id jest w ORDER BY.',
    67: 'Stronicowanie to jeden ze sposobów na „nie wysyłaj wszystkiego”. Tu lepszy jest filtr miejsca: człowiek patrzy na jeden kawałek mapy. Bliskie punkty połącz w jeden z liczbą.',
    68: 'Starsze mają mniejszy numer, więc bierzesz 50 największych spośród mniejszych od pierwszej widocznej. Na ekranie odwróć porcję, żeby najnowsza była na dole.',
    69: 'Warunek czas > ? pominie drugi wpis z tej samej chwili. Import potrafi nadać tysiącom wierszy ten sam czas, bo CURRENT_TIMESTAMP nie zmienia się w transakcji. Dodaj id do pary.',
    70: 'Kursor musi mieć dokładnie tę wartość, po której sortuje baza. U nas po obcięciu ułamków dwa już pokazane wpisy wróciły na listę. Przy sortowaniu malejącym część by zniknęła.',
    71: 'Usługa oddaje encje, a kontroler DTO, a numer i liczba stron przechodzą bez przepisywania. Spring ma Page.map. W swoim rekordzie to jedna krótka metoda.',
    72: 'Zmiana wersji biblioteki może wtedy zmienić twoje API. Spring sam ostrzega, że ten format nie jest stały. Zrób własny rekord albo użyj PagedModel.',
    73: 'Wystarczy jeden czynnik typu long, żeby całe działanie poszło w long. Rzutowanie gotowego wyniku jest za późne, bo już się zawinął. Górny limit strony też by pomógł.',
    74: 'Wzór dla zera wierszy daje 0 stron, i to jest poprawne. Brakuje tylko osobnego widoku. Pokaż zdanie „nic nie znaleziono”, a pasek stron ukryj.',
    75: 'Liczba oznacza miejsce na liście SELECT. Działa, ale zmiana kolejności kolumn cicho zmieni sortowanie, a wtedy strony i kursor przestaną do siebie pasować. Pisz nazwę.',
    76: 'Warunek WHERE nie zależy od LIMIT, więc następna porcja może być inna. Przy OFFSET zmiana rozmiaru wymaga przeliczenia numeru strony, inaczej klient przeskoczy część listy.',
    77: 'Nowe wpisy nie wejdą wtedy na listę, więc nic jej nie zepchnie. Usunięcia nadal mogą ją przesunąć. DISTINCT nie pomoże, bo każda strona to osobne zapytanie.',
    78: 'Nadal trzeba przejść 100 000 wpisów, ale są małe i leżą obok siebie, a do tabeli baza sięga tylko po 20. Pomijanie nie znika. Prawdziwe rozwiązanie to keyset.',
    79: 'Stare programy działają dalej, a nowe korzystają z lepszego sposobu. Podaj termin wyłączenia i sprawdzaj w logu, kto jeszcze używa starego. Zmiana znaczenia page zepsułaby je po cichu.',
    80: 'Średnia tonie w tysiącach szybkich pierwszych stron. Patrz na najwolniejsze zapytania (p99, pg_stat_statements), a nie na średnią. Głęboko zaglądają często roboty.',
    81: 'Mapa witryny (sitemap) podaje adresy towarów bez przechodzenia listy, więc robot nie musi iść w głąb. Kod 500 tylko pogorszyłby pozycję sklepu w wynikach.',
    82: 'W teście jest 50 wierszy, więc nikt nie zauważy kłopotu, aż przyjdzie OutOfMemoryError. Zostaw ją tylko dla małych słowników. Dla reszty wymagaj limitu.',
    83: 'H2 też odmawia, kodem 90008. Najczęściej winny jest numer strony 0 albo przekręcony int. Sprawdź numer wcześniej i odpowiedz 400, zamiast czekać na wyjątek z bazy.',
    84: 'To dosłownie „daj najwyżej zero”, a nie „bez limitu”. Czasem używa się tego, by poznać same kolumny. W API lepiej wymagać rozmiaru od 1, bo pusta strona wygląda na koniec.',
    85: 'U nas towar bez ceny był na zwykłej liście, a w keyset zniknął bez śladu. Użyj NOT NULL albo COALESCE i zastąp puste wartości stałą, także w indeksie.',
    86: 'ORDER BY id DESC LIMIT 20, a potem odwróć listę w Javie. Baza czyta indeks od końca i niczego nie pomija. OFFSET równy liczbie wierszy da pustą listę.',
    87: 'Klient rzadko zauważy różnicę między 10 231 a 10 233. Sama lista jest nadal świeża. Dla każdego filtra zapamiętaj osobną liczbę, bo inaczej pokażesz cudzy wynik.',
    88: 'Następne uruchomienie zaczyna od WHERE id > tej wartości. Zapisuj ją w tej samej transakcji co wyniki porcji, inaczej po awarii część przetworzysz drugi raz.',
    89: 'Wiele dokumentów dostaje tę samą ocenę, więc bez rozstrzygnięcia remisów wyniki będą skakać między stronami. Powtórzona trafność nic nie da, bo znów jest równa.',
    90: 'OFFSET liczy miejsca od nowa przy każdej prośbie, a nie pamięta wierszy. Do konkretnej rzeczy daj link do niej, a nie do strony listy.',
    91: 'Page musi znać liczbę wszystkich, a sama strona jej nie poda. Spring pomija COUNT, gdy może go wyliczyć, np. gdy pierwsza strona jest niepełna.',
    92: 'Liczenie nie potrzebuje dociągania powiązań i bywa dużo prostsze: SELECT COUNT(o) FROM Order o. Z zapytania z FETCH Spring nie zawsze ułoży poprawne liczenie sam.',
    93: 'Metoda oddaje Window<T>, a następna prośba dostaje pozycję z ostatniego elementu, przez positionAt. Slice wygląda podobnie, ale pod spodem nadal używa OFFSET.',
    94: 'Żeby to wiedzieć, musiałby policzyć wszystkie wcześniejsze, czyli zrobić to, czego keyset unika. Można liczyć kliknięcia, ale zmiany w tabeli i tak to zaburzą.',
    95: 'Tak bywa, gdy API odsiewa część wierszy po pobraniu. Kończ po next, a nie po liczbie. Program, który przerywa przy krótszej stronie, zgubi resztę danych.',
    96: 'Warunek, sortowanie i indeks muszą mówić o tych samych kolumnach w tej samej kolejności. Przy cena > ? i ORDER BY id ostatni wiersz strony nie mówi, gdzie zacząć następną.',
    97: 'Prawie dwa miliony pominiętych wierszy co minutę to rzadko człowiek, częściej eksport albo robot. Daj im kursor, a ludziom lepszy filtr. Większa pula i limit czasu tylko to przykryją.',
    98: 'Każdy z tych punktów odpowiada jednej z najczęstszych usterek: powtórkom, brakowi pamięci, pustym stronom i wolnemu działaniu. Sprawdź je przed pierwszym wdrożeniem.',
    99: 'Sprawdź ORDER BY, a potem to, czy lista zmienia się w trakcie. Remis naprawisz przez id na końcu, a nowe wiersze dopiero przez keyset. Długość strony niczego tu nie zmienia.',
    100: 'OFFSET zostaje dobrym wyborem dla małych list ze skokami, a COUNT tylko tam, gdzie ktoś potrzebuje liczby. Wczytanie wszystkiego działa w teście, a pada na prawdziwych danych.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: lista zmienia się między stronami', t: 'Dziewięć towarów, strony po trzy. Klient ogląda pierwszą stronę, a w tym czasie ktoś zmienia tabelę. Potem klient klika „dalej”.\n\n1. **Nic się nie zmieniło.** Oba sposoby dają 4, 5, 6.\n2. **Ktoś usunął towar 1.** Wszystkie numery przesunęły się o jeden. `OFFSET 3` pomija teraz 2, 3, 4, więc towaru 4 klient nigdy nie zobaczy. Keyset pyta „co jest po numerze 3?” i daje 4, 5, 6.\n3. **Ktoś dodał towar 0.** Teraz `OFFSET 3` pomija 0, 1, 2, a klient drugi raz ogląda towar 3.\n4. **Zadanie, które zmienia czytane wiersze.** Oznaczamy nowe zamówienia jako wysłane, stronami po trzy. Po pierwszej stronie lista skróciła się o trzy, a my i tak pomijamy następne trzy. Trzy z dziewięciu zostają niewysłane.\n5. **Za duży numer strony.** Mnożenie w `int` przekracza zakres i daje liczbę ujemną. Wystarczy `1L`.\n\nPunkt 4 jest najgroźniejszy, bo program kończy się bez błędu.', k: String.raw`import java.sql.*;

static List<Integer> ids(Connection c, String sql, Object... values) throws SQLException {
    try (PreparedStatement p = c.prepareStatement(sql)) {
        for (int i = 0; i < values.length; i++) p.setObject(i + 1, values[i]);
        try (ResultSet r = p.executeQuery()) {
            List<Integer> all = new ArrayList<>();
            while (r.next()) all.add(r.getInt(1));
            return all;
        }
    }
}
static void run(Connection c, String sql) throws SQLException {
    try (Statement s = c.createStatement()) { s.execute(sql); }
}
static void od_nowa(Connection c) throws SQLException {
    run(c, "DELETE FROM towary");
    run(c, "INSERT INTO towary SELECT X, 'NOWE' FROM SYSTEM_RANGE(1, 9)");
}

static void dalej(Connection c, String nazwa, String zmiana) throws SQLException {
    od_nowa(c);
    List<Integer> pierwsza = ids(c, "SELECT id FROM towary ORDER BY id LIMIT 3");
    if (zmiana != null) run(c, zmiana);
    System.out.println(nazwa + ": najpierw " + pierwsza
            + ", OFFSET " + ids(c, "SELECT id FROM towary ORDER BY id LIMIT 3 OFFSET 3")
            + ", keyset " + ids(c, "SELECT id FROM towary WHERE id > ? ORDER BY id LIMIT 3", pierwsza.getLast()));
}

static void wyslij(Connection c, List<Integer> numery) throws SQLException {
    for (int id : numery) run(c, "UPDATE towary SET status = 'WYSLANE' WHERE id = " + id);
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:strony")) {
    run(c, "CREATE TABLE towary (id INT PRIMARY KEY, status VARCHAR(10))");
    dalej(c, "bez zmian", null);
    dalej(c, "usunięty 1", "DELETE FROM towary WHERE id = 1");
    dalej(c, "dodany 0", "INSERT INTO towary VALUES (0, 'NOWE')");

    od_nowa(c);
    for (int offset = 0; ; offset += 3) {
        List<Integer> strona = ids(c, "SELECT id FROM towary WHERE status = 'NOWE' ORDER BY id LIMIT 3 OFFSET ?", offset);
        if (strona.isEmpty()) break;
        wyslij(c, strona);
    }
    System.out.println("wysyłka przez OFFSET, zostały: " + ids(c, "SELECT id FROM towary WHERE status = 'NOWE' ORDER BY id"));

    od_nowa(c);
    for (int ostatni = 0; ; ) {
        List<Integer> strona = ids(c, "SELECT id FROM towary WHERE status = 'NOWE' AND id > ? ORDER BY id LIMIT 3", ostatni);
        if (strona.isEmpty()) break;
        wyslij(c, strona);
        ostatni = strona.getLast();
    }
    System.out.println("wysyłka przez keyset, zostały: " + ids(c, "SELECT id FROM towary WHERE status = 'NOWE' ORDER BY id"));
}
int page = 30_000_001, size = 100;
System.out.println("int: " + (page - 1) * size + ", long: " + (page - 1L) * size);
// bez zmian: najpierw [1, 2, 3], OFFSET [4, 5, 6], keyset [4, 5, 6]
// usunięty 1: najpierw [1, 2, 3], OFFSET [5, 6, 7], keyset [4, 5, 6]
// dodany 0: najpierw [1, 2, 3], OFFSET [3, 4, 5], keyset [4, 5, 6]
// wysyłka przez OFFSET, zostały: [4, 5, 6]
// wysyłka przez keyset, zostały: []
// int: -1294967296, long: 3000000000`,
    grafika: { plik: 'offset-czy-keyset', svg: ['tabele', { title: 'OFFSET czy keyset', alt: 'Porównanie dwóch sposobów w pięciu sytuacjach. Skok do strony siódmej umie tylko OFFSET. Na dalekich stronach OFFSET zwalnia, a keyset nie. Po usunięciu wiersza OFFSET gubi towar, po dodaniu powtarza, a keyset działa dobrze. Przy zmienianiu czytanych wierszy OFFSET pomija część pracy.', note: 'Człowiek klikający numery: OFFSET. Program lub przewijanie bez końca: keyset.', tables: [{ name: 'Ta sama sytuacja, dwa sposoby', cols: ['sytuacja', 'OFFSET', 'keyset'], rows: [['skok do strony 7', 'tak', 'nie'], ['daleka strona', 'coraz wolniej', 'tak samo szybko'], ['ktoś usunął wiersz', 'gubi jeden', 'bez zmian'], ['ktoś dodał na początku', 'powtarza jeden', 'bez zmian'], ['zmieniasz czytane wiersze', 'pomija część', 'bierze wszystkie']], cell: { '0,1': 'ok', '0,2': 'no', '1,1': 'host', '1,2': 'ok', '2,1': 'no', '2,2': 'ok', '3,1': 'no', '3,2': 'ok', '4,1': 'no', '4,2': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: strony dla człowieka i dla programu', t: 'DAO daje dwa rodzaje stron. Panel sklepu dostaje `Page` z numerami, a aplikacja w telefonie `Slice` ze wskaźnikiem następnej porcji.\n\n1. **`Page<T>` kosztuje dwa zapytania.** Jedno po wiersze, drugie po `COUNT(*)`. W zamian znasz liczbę stron. Dla 23 towarów po 10 są trzy strony, a na ostatniej trzy towary.\n2. **Liczba stron w liczbach całkowitych.** `(23 + 10 - 1) / 10` daje 3. Nie trzeba `double` ani `Math.ceil`.\n3. **`Slice<T>` kosztuje jedno.** Prosimy o jeden wiersz więcej i wiemy, czy jest coś dalej.\n4. **Wskaźnik.** Zapisujemy w nim cenę i numer ostatniego wiersza. Aplikacja odsyła go bez zaglądania do środka. Base64 to tylko inny zapis, a nie tajemnica, dlatego przy odczycie i tak go sprawdzamy.\n5. **Cała lista.** Ceny się powtarzają, a mimo to każdy towar pojawia się dokładnie raz.\n6. **Zły rozmiar i zepsuty wskaźnik** kończą się jasną odmową.', k: String.raw`import java.sql.*;

record Product(int id, int price) { }
record Page<T>(List<T> rows, int page, int size, long total) {
    long pages() { return (total + size - 1) / size; }       // zaokrąglenie w górę
    boolean hasNext() { return page < pages(); }
}
record Slice<T>(List<T> rows, String next) { }

record Cursor(int price, int id) {
    String text() { return Base64.getUrlEncoder().withoutPadding().encodeToString((price + ":" + id).getBytes(StandardCharsets.UTF_8)); }
    static Cursor parse(String text) {
        try {
            String[] parts = new String(Base64.getUrlDecoder().decode(text), StandardCharsets.UTF_8).split(":");
            return new Cursor(Integer.parseInt(parts[0]), Integer.parseInt(parts[1]));
        } catch (RuntimeException e) {
            throw new IllegalArgumentException("zły wskaźnik strony");
        }
    }
}

static class ProductDao {
    private final Connection c;
    int queries;
    ProductDao(Connection c) { this.c = c; }

    Page<Product> page(int page, int size) throws SQLException {
        check(size);
        if (page < 1) throw new IllegalArgumentException("strona od 1");
        List<Product> rows = query("SELECT id, cena FROM towary ORDER BY cena, id LIMIT ? OFFSET ?", size, (page - 1L) * size);
        return new Page<>(rows, page, size, count());
    }
    Slice<Product> after(String cursor, int size) throws SQLException {
        check(size);
        List<Product> rows;
        if (cursor == null) {
            rows = query("SELECT id, cena FROM towary ORDER BY cena, id LIMIT ?", size + 1);
        } else {
            Cursor last = Cursor.parse(cursor);
            rows = query("SELECT id, cena FROM towary WHERE (cena, id) > (?, ?) ORDER BY cena, id LIMIT ?", last.price(), last.id(), size + 1);
        }
        boolean more = rows.size() > size;
        List<Product> shown = List.copyOf(rows.subList(0, Math.min(size, rows.size())));
        return new Slice<>(shown, more ? new Cursor(shown.getLast().price(), shown.getLast().id()).text() : null);
    }
    private static void check(int size) {
        if (size < 1 || size > 100) throw new IllegalArgumentException("rozmiar od 1 do 100");
    }
    private long count() throws SQLException {
        queries++;
        try (Statement s = c.createStatement(); ResultSet r = s.executeQuery("SELECT COUNT(*) FROM towary")) { r.next(); return r.getLong(1); }
    }
    private List<Product> query(String sql, Object... values) throws SQLException {
        queries++;
        try (PreparedStatement p = c.prepareStatement(sql)) {
            for (int i = 0; i < values.length; i++) p.setObject(i + 1, values[i]);
            try (ResultSet r = p.executeQuery()) {
                List<Product> all = new ArrayList<>();
                while (r.next()) all.add(new Product(r.getInt(1), r.getInt(2)));
                return all;
            }
        }
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:sklep22"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE towary (id INT PRIMARY KEY, cena INT NOT NULL)");
    s.execute("INSERT INTO towary SELECT X, MOD(X, 3) * 10 + 10 FROM SYSTEM_RANGE(1, 23)");   // tylko ceny 10, 20, 30
    s.execute("CREATE INDEX towary_cena_id ON towary (cena, id)");
    ProductDao dao = new ProductDao(c);

    Page<Product> last = dao.page(3, 10);
    System.out.println("strona " + last.page() + " z " + last.pages() + ", wierszy " + last.rows().size() + ", dalej " + last.hasNext() + ", zapytań " + dao.queries);
    System.out.println("strona 9: " + dao.page(9, 10).rows());

    dao.queries = 0;
    List<Integer> seen = new ArrayList<>();
    String cursor = null;
    do {
        Slice<Product> slice = dao.after(cursor, 5);
        System.out.println(slice.rows().stream().map(p -> p.price() + "/" + p.id()).toList() + " dalej: " + slice.next());
        slice.rows().forEach(p -> seen.add(p.id()));
        cursor = slice.next();
    } while (cursor != null);
    System.out.println("zebrane " + seen.size() + ", różne " + new HashSet<>(seen).size() + ", zapytań " + dao.queries);

    for (String zly : new String[] {"abc", "MTA6eA"}) {
        try { dao.after(zly, 5); } catch (IllegalArgumentException e) { System.out.println(zly + ": " + e.getMessage()); }
    }
    try { dao.after(null, 1_000_000); } catch (IllegalArgumentException e) { System.out.println("milion: " + e.getMessage()); }
}
// strona 3 z 3, wierszy 3, dalej false, zapytań 2
// strona 9: []
// [10/3, 10/6, 10/9, 10/12, 10/15] dalej: MTA6MTU
// [10/18, 10/21, 20/1, 20/4, 20/7] dalej: MjA6Nw
// [20/10, 20/13, 20/16, 20/19, 20/22] dalej: MjA6MjI
// [30/2, 30/5, 30/8, 30/11, 30/14] dalej: MzA6MTQ
// [30/17, 30/20, 30/23] dalej: null
// zebrane 23, różne 23, zapytań 5
// abc: zły wskaźnik strony
// MTA6eA: zły wskaźnik strony
// milion: rozmiar od 1 do 100` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Klient widzi ten sam towar na dwóch stronach.** Remisy bez `id` na końcu albo ktoś dodał wiersz w trakcie.\n- **Pierwsze strony są szybkie, ostatnie trwają wieki.** `OFFSET` czyta i wyrzuca wszystko, co pomija.\n- **Lista jest szybka, a strona się ładuje długo.** Winne bywa `COUNT(*)`. Zastąp je prośbą o jeden wiersz więcej.\n- **Nocne zadanie robi tylko część pracy.** Zmienia wiersze, po których się stronicuje, i używa `OFFSET`.\n- **Strona ma 20 zamówień, a klient widzi 7.** `LIMIT` policzył pozycje po złączeniu.\n- **Keyset kończy się za wcześnie.** W kolumnie sortowania są wartości `NULL` albo warunek nie ma `id`.\n- **Strona 1 pokazuje drugą porcję.** Spring liczy od zera.\n- **Błąd o ujemnym przesunięciu.** Mnożenie w `int` przekroczyło zakres.' },
];
