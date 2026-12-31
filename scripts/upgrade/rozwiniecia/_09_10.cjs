// 09/10 DELETE z Javy: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Klient kliknął „Usuń konto”, a po godzinie dzwoni, że to pomyłka. Albo odwrotnie: żąda usunięcia danych, a one dalej wiszą w bazie. W tej lekcji nauczysz się usuwać tak, żeby zniknęło dokładnie to, co miało zniknąć, i żeby dało się naprawić pomyłkę.\n\nPo tej lekcji będziesz umieć:\n\n- usunąć wiersz i sprawdzić, czy naprawdę zniknął,\n- wybrać między usunięciem na stałe a koszem,\n- przewidzieć, co stanie się z zamówieniami usuwanego klienta,\n- posprzątać miliony starych wierszy bez zatrzymywania programu.' },
    2: { t: '`DELETE` wysyłasz przez `executeUpdate()` i dostajesz liczbę usuniętych wierszy. Zero to nie błąd: po prostu nic nie pasowało do warunku. Dlatego usunięcie można bezpiecznie powtórzyć.\n\n- **Usunięcie na stałe** (hard delete): wiersza już nie ma. Po `commit()` zostaje tylko kopia zapasowa.\n- **Kosz** (soft delete): zwykły `UPDATE`, który wpisuje datę usunięcia. Wiersz zostaje, tylko program go nie pokazuje.\n\nBaza nie wie, że wiersz jest „w koszu”. Dla niej to nadal zwykły wiersz.' },
    3: { t: 'Niszczarka: kartki nie ma i nikt jej nie sklei. Szuflada „nieaktualne”: kartka nie leży na biurku, ale możesz po nią wrócić. Szuflada ma dwie wady: z czasem się zapycha, a dane w niej nadal są, więc nadal trzeba je chronić. Gdy ktoś prosi o zniszczenie swoich danych, szuflada nie wystarczy.' },
    4: { t: 'Ola usuwa notatkę „urlop”. Po `DELETE` żadne zapytanie już jej nie pokaże. W koszu wiersz dalej jest, a znika tylko z zapytań, które pytają o czynne:' },
    5: { t: 'Właściciel jest w warunku, więc nikt nie usunie cudzej notatki. Jedno polecenie sprawdza i usuwa naraz, dlatego nikt nie wejdzie pomiędzy. Wynik `false` pokaż jako „nie ma takiej notatki”:' },
    6: { t: 'Data mówi więcej niż `true/false`: wiadomo, kiedy opróżnić kosz. Warunek `IS NULL` pilnuje, żeby drugie kliknięcie nie przesunęło daty. Jeśli chcesz wiedzieć, kto usunął, dodaj kolumnę z numerem osoby:' },
    7: { t: 'Klient ma zamówienia. Klucz obcy pilnuje, żeby zamówienie nie wskazywało na nikogo. Przy tworzeniu tabeli wybierasz jedną z trzech reakcji: odmowa, usunięcie dzieci albo wpisanie im `NULL`.\n\nPrzy odmowie usuwasz sam, od dzieci do rodzica i w jednej transakcji. Możesz też wybierać za każdym razem: klient bez zamówień znika na stałe, a klient z historią idzie do kosza. Najpewniej spróbować `DELETE` i na kod 23503 odpowiedzieć koszem:' },
    8: { t: '- `DELETE FROM notatki` bez `WHERE` usuwa wszystko.\n- Drugie usunięcie tego samego wiersza zwraca 0, bez błędu.\n- Gdy choć jeden wiersz łamie klucz obcy, całe polecenie się cofa. Nie znika nawet część.\n- Przy kaskadzie `executeUpdate()` liczy tylko wiersze z tabeli podanej w `DELETE`.\n- Numer po usuniętym wierszu nie wraca. Dziury w numeracji są normalne.\n- `TRUNCATE` opróżnia całą tabelę szybciej, ale nie przyjmuje `WHERE`.\n- Do `commit()` pomyłkę cofa `rollback()`. Potem zostaje kopia zapasowa.' },
    9: { t: '- Kosz w poczcie i na dysku: 30 dni na zmianę zdania.\n- Usunięcie konta: dane osobowe znikają, faktury zostają.\n- Nocne sprzątanie wygasłych sesji i linków.\n- Dziennik zmian: kto, kiedy i co usunął.\n- Porządki po testach.\n- Rekrutacja: „soft delete czy hard delete?” oraz „`DELETE`, `TRUNCATE` i `DROP`”.' },
    10: { t: '- Wiersz w koszu dalej zajmuje swój e-mail w kolumnie `UNIQUE`.\n- Jeden `SELECT` bez warunku i usunięte dane wracają na ekran albo do raportu.\n- Klucz obcy nie wie o koszu, więc pozwoli dodać zamówienie „usuniętemu” klientowi.\n- Tabela rośnie, a razem z nią indeksy i kopie zapasowe.\n- Kosz to nie jest usunięcie danych osobowych.' },
    11: { t: 'Ala usunęła konto i chce założyć nowe. Program mówi jej, że adres jest zajęty, a ona wie, że konta nie ma. Po zwykłym `DELETE` ten kłopot by nie powstał, bo adres zniknąłby razem z wierszem:' },
    12: { t: 'Baza sprawdza powtórki tylko dla kont, które nie są w koszu. Sprawdziliśmy to w H2: nowe konto przechodzi, a dwa czynne z tym samym adresem dalej są niemożliwe. Przywrócenie starego konta też dostanie wtedy odmowę 23505. Dawny sposób to dopisanie do adresu końcówki, np. numeru konta, ale wtedy przed przywróceniem trzeba ją odciąć:' },
    13: { t: '- Sesje, linki, dane tymczasowe: `DELETE`.\n- Ktoś może zmienić zdanie: kosz i sprzątanie po kilku tygodniach.\n- Faktury i płatności: nie usuwaj, zmień status.\n- Żądanie usunięcia danych osobowych: `DELETE` albo trwałe zamazanie danych w wierszach, które muszą zostać.\n- Miliony starych wierszy: porcje z `commit()` po każdej.\n\nW naszej próbie w H2 usunięcie 300 000 wierszy naraz trwało 0,8 s, a w 30 porcjach około sekundy. Porcje są trochę wolniejsze, za to inni nie czekają na koniec całości.' },
    14: { t: 'Przed `DELETE` policz wiersze tym samym warunkiem, a po nim sprawdź wynik. Usuwaj w transakcji, od dzieci do rodzica. Właściciela wpisuj do `WHERE`. Kosz daje czas na pomyłkę, ale wymaga warunku w każdym odczycie i sprzątania. Dane osobowe usuń naprawdę.' },
  },
  o: {
    1: { A: 'true, gdy coś usunięto', B: 'Usunięte wiersze' },
    2: { D: 'Usuwa pierwszy wiersz' },
    3: { B: 'Wynik 1, jak za pierwszym razem', C: 'Wynik -1 zamiast liczby' },
    4: { A: 'Usunięciem, które czeka na commit()', C: 'Usunięciem z zapisem w dzienniku bazy', D: 'Przeniesieniem wiersza do kopii zapasowej' },
    6: { A: 'Nie da się go opróżnić', B: 'Nie działa z kluczem głównym', C: 'Wymaga wyłączenia transakcji' },
    16: { D: 'Stare konto zostanie nadpisane' },
    25: { A: 'Wyłączyć klucze obce', C: 'Włączyć autocommit', D: 'Dodać indeks na kolumnie z warunku' },
    26: { A: 'rollback() na nowym połączeniu', B: 'Drugi DELETE z odwrotnym warunkiem', D: 'Ponowne połączenie z bazą' },
    27: { B: 'Gdy tabela jest mała', C: 'Gdy dzieci to pozycje koszyka', D: 'Nigdy, CASCADE zawsze jest bezpieczniejszy' },
    31: { D: 'Projekt i zadania z NULL' },
    32: { B: 'SELECT zablokuje całą tabelę', C: 'DELETE nie zadziała po SELECT' },
    34: { D: 'Używać długich, losowych numerów' },
    35: { A: 'Bo 403 oznacza brak logowania', B: 'Bo 403 nie działa z DELETE', D: 'Bo 404 nie zapisuje się w logu serwera' },
    38: { A: 'Link nie wyśle ciasteczka sesji', B: 'GET nie przyjmuje numeru', D: 'Przeglądarka blokuje takie linki' },
    39: { B: 'Data zajmuje mniej miejsca', C: 'Flagi nie da się zmienić z powrotem', D: 'Data działa bez WHERE' },
    40: { A: 'Ustawić limit wielkości tabeli', B: 'Ustawić setQueryTimeout na 30 dni', C: 'Usuwać przy każdym SELECT' },
    41: { A: 'Komentarzem przy tabeli', C: 'Kluczem obcym do tabeli kosza', D: 'Dodatkowym indeksem' },
    42: { B: 'Kazać jej podać inny adres', D: 'Sprawdzać powtórki tylko w Javie' },
    43: { B: 'Baza połączy oba konta', C: 'Nowe konto trafi do kosza' },
    45: { C: 'Tak, po opróżnieniu pamięci podręcznej', D: 'Tak, jeśli jest data usunięcia' },
    47: { B: 'Ukryciu kolumny w widoku', C: 'Przeniesieniu ich do innej tabeli', D: 'Zaszyfrowaniu hasłem znanym programowi' },
    48: { A: 'Definicji tabeli i nazwach jej kolumn', B: 'Zamkniętym obiekcie ResultSet', C: 'Kluczu głównym' },
    49: { A: 'Jednym DELETE w środku dnia', C: 'Po jednym wierszu, z autocommit', D: 'Najpierw usunąć klucz główny' },
    51: { B: 'Po 10 powtórzeniach', C: 'Gdy poleci wyjątek', D: 'Gdy porcja trwa ponad minutę' },
    53: { A: 'Klucza głównego klientów', C: 'Większej puli połączeń', D: 'Kolumny z datą usunięcia' },
    55: { B: 'W żadnej bazie', C: 'W każdej bazie', D: 'Tylko gdy tabela jest mała' },
    56: { A: 'Usuwanie trwa jeszcze w tle po commit()', B: 'Zabrakło commit(), więc nic nie zniknęło', C: 'Wiersze są w koszu i da się je przywrócić' },
    57: { D: 'Oba w jednym poleceniu SQL' },
    59: { B: 'Oba polecenia zostaną wycofane', C: 'Wiersz zostanie ze starą treścią', D: 'Drugi od razu dostanie 0' },
    62: { D: 'executeUpdate() i getResultSet()' },
    64: { A: 'Zbyt wolne wyszukiwanie po tekście', B: 'Brak ORDER BY przy usuwaniu', C: 'Nic, warunek jest ten sam' },
    67: { D: 'setInt() trzy razy dla jednego ?' },
    68: { B: 'Usunąć też 3 i 4', C: 'Wstawić nową pozycję 2' },
    70: { A: 'Gdy tabela jest mała', B: 'Dla wygasłych sesji i jednorazowych linków', D: 'Dla danych testowych' },
    72: { A: 'Jego konto i założyć je od nowa', B: 'Historię jego zamówień i logowań', C: 'Tylko bieżącą sesję' },
    73: { C: 'Nie, baza je ukrywa', D: 'Tak, ale tylko administrator' },
    74: { A: 'Uruchomić test drugi raz', B: 'Usunąć klucze obce z projektu', D: 'Złapać wyjątek i iść dalej' },
    76: { C: '„Usunąć?”' },
    77: { A: 'Dwa takie pytania', C: 'Wyszarzony przycisk', D: 'Usuwanie dopiero w nocy' },
    78: { A: 'Żeby zapytania były krótsze', D: 'Żeby działał ON DELETE CASCADE' },
    79: { C: 'Dodaje pusty wiersz 99' },
    80: { A: 'Żadna, to dwie nazwy tego samego', B: 'JPA działa tylko w bazach testowych', C: 'Baza wpisuje dzieciom NULL' },
    82: { A: 'DELETE nie używa indeksów', B: 'Indeksy wyłączają transakcje', D: 'Indeksy blokują klucz główny' },
    83: { B: 'Kolumna true/false zamiast daty', D: 'Większa pula połączeń' },
    84: { A: 'DELETE działa z opóźnieniem', B: 'Kaskada go przywróciła', C: 'Zabrakło indeksu na nazwie' },
    85: { A: 'E-mail może wyjść dopiero po zamknięciu połączenia', C: 'Nic, transakcja obejmuje też e-mail' },
    88: { A: 'Czytać uważniej polecenia przed wysłaniem', B: 'Zawsze zaczynać od BEGIN', C: 'Inne nazwy tabel w testach' },
    89: { C: 'removePermanently()', D: 'updateDate()' },
    90: { A: 'Baza nie działa' },
    91: { C: 'Zawsze hard, bo jest szybszy' },
    95: { A: 'Zmienić szefowi numer', D: 'Usunąć klucz obcy z tabeli na stałe' },
    96: { C: 'DELETE produktów i wpisanie ich jeszcze raz' },
    98: { A: 'Od uruchomienia DELETE z poprawionym warunkiem', B: 'Od restartu bazy', D: 'Od wgrania całej kopii na działającą bazę' },
    100: { B: 'Klucze obce tylko przeszkadzają w usuwaniu' },
  },
  w: {
    1: 'Tak samo jak przy UPDATE. Samych danych już nie odczytasz, więc jeśli są potrzebne, np. do historii, pobierz je przed usunięciem i w tej samej transakcji.',
    2: 'Pusta tabela dalej istnieje i można do niej dodawać. Razem z definicją usuwa ją dopiero DROP TABLE. Składnia jest poprawna, więc nikt nie zapyta, czy na pewno.',
    3: 'Warunek do niczego nie pasuje, a to dla bazy zwykła sytuacja. Dlatego usuwanie można bezpiecznie powtórzyć po zerwaniu sieci.',
    4: 'To zwykły UPDATE. O tym, że wiersz jest „usunięty”, wie tylko program, bo to on pomija go w zapytaniach. Dla bazy nic nie zniknęło.',
    5: 'Wystarczy wyczyścić datę usunięcia. Po DELETE i commit() zostaje tylko kopia zapasowa. Tabela z koszem jest za to większa, a dane osobowe nadal w niej są.',
    6: 'Jedno zapomniane WHERE i usunięte dane wracają na ekran albo do raportu. Tabela też rośnie, dopóki nikt nie sprząta, więc to sprzątanie trzeba napisać.',
    7: 'Tylko Olek jest z Radomia. Ewa ma w mieście NULL, więc porównanie daje „nie wiadomo” i jej wiersz zostaje, tak samo jak wiersz Ali z Gdyni.',
    8: 'Pasuje tylko Olek. Dla Ewy NULL <> \'Gdynia\' daje „nie wiadomo”, a DELETE bierze tylko pewną prawdę. Dwójka wyszłaby z dopisanym OR miasto IS NULL.',
    9: 'Porównanie = NULL nigdy nie jest prawdą, nawet dla Ewy. Braku wartości szuka się przez IS NULL. Baza nie zgłasza błędu, więc zdradza to tylko wynik 0.',
    10: 'Zamówienia 10 i 11 wskazywałyby na nikogo, więc baza odmawia z kodem 23503 i nic nie znika. Trójka wymagałaby kaskady, a i tak liczyłby się tylko klient.',
    11: 'Ewa nie ma zamówień, więc nic nie broni jej wiersza. Klucz obcy przeszkadza tylko wtedy, gdy ktoś na dany wiersz wskazuje, a nie przy całej tabeli.',
    12: 'Zniknęły też zamówienia Ali, ale executeUpdate() liczy tylko wiersze z tabeli podanej w DELETE. Jedynka może więc ukrywać tysiące usuniętych wierszy.',
    13: 'Zamówienia 10 i 11 należały do Ali i zniknęły razem z nią. Zostało zamówienie 12 Olka. Kaskada idzie za kluczem, więc cudzych wierszy nie rusza.',
    14: 'Zamówienie zostało, ale straciło wskazanie na klienta. Gdyby kolumna była NOT NULL, usunięcie by się nie udało, bo baza nie miałaby co wpisać.',
    15: 'rollback() oddał wszystkie wiersze. Przed commit() nawet DELETE bez WHERE da się cofnąć. Przy włączonym autocommit wyszłoby 0 i nie byłoby czego cofać.',
    16: 'Dla bazy konto 2 to zwykły wiersz, który trzyma ten adres. O koszu wie tylko program. Olek zobaczy „adres zajęty”, choć swoje konto usunął.',
    17: 'UPDATE tylko zmienił flagę, więc oba wiersze dalej są w tabeli. Czynne policzyłbyś z WHERE aktywne, a wtedy wyszłoby 0.',
    18: 'Usunięcie trójki nie cofa licznika numerów. Numer 3 już nie wróci i to jest w porządku: stary link do biletu 3 nie pokaże cudzego biletu.',
    19: 'Ewa nie ma zamówień, a mimo to zostaje. Lista z NULL sprawia, że NOT IN nigdy nie jest prawdą. Z NOT EXISTS w naszej próbie zniknął jeden wiersz, czyli Ewa.',
    20: 'Parametr jest tekstem, nie kawałkiem SQL, więc apostrof w nim nic nie psuje i nikt nie ma takiego imienia. Drugie i trzecie wywołanie trafia po jednym wierszu.',
    21: 'Wyniki są w kolejności addBatch(). Klienta 9 nie ma, więc w środku jest 0, a reszta paczki działa dalej. To nie błąd, więc nie ma też wyjątku.',
    22: 'DELETE nie oddaje wierszy, więc potrzebuje executeUpdate(). H2 odmawia, zanim cokolwiek usunie. Inny sterownik może najpierw wykonać polecenie, więc tego nie sprawdzaj na żywo.',
    23: 'Najpierw znikają 2 zamówienia Ali, potem ona sama: 2 + 1. W tej kolejności klucz obcy nie ma czego bronić. Odwrotnie pierwszy DELETE skończyłby się kodem 23503.',
    24: 'Zniknął tylko klient 1. Pozostałe wiersze zachowują swoje numery i dane, bo id to stała wartość wiersza, a nie jego miejsce na liście.',
    25: 'Zobaczysz, które wiersze znikną i ile ich jest. Potem BEGIN, DELETE, porównanie liczby i dopiero commit. Autocommit zabrałby możliwość cofnięcia.',
    26: 'Po zatwierdzeniu transakcji nie ma czego cofać, na żadnym połączeniu. Dane odzyskuje się na osobnej bazie z kopii i dokłada tylko brakujące wiersze.',
    27: 'Odmowa zmusza do świadomej decyzji. CASCADE skasowałby faktury po cichu, przy okazji usuwania klienta, a wynik 1 niczego by nie zdradził.',
    28: 'Pozycja koszyka bez koszyka nie ma sensu. Pracownicy, książki i faktury żyją własnym życiem, więc nie powinny znikać dlatego, że ktoś usunął dział.',
    29: 'Wpis z autorem NULL program pokaże jako „konto usunięte”. Kolumna z autorem musi pozwalać na NULL. CASCADE skasowałby wpisy, a zwykły klucz nie puściłby autora.',
    30: 'Zawsze od tych, na które nikt nie wskazuje. Transakcja nie zmienia kolejności: klucz obcy sprawdzany jest zwykle po każdym poleceniu, a nie przy commit().',
    31: 'Przy autocommit pierwszy DELETE jest już zatwierdzony, więc zadania przepadły. W transakcji rollback() oddałby je razem z całą resztą.',
    32: 'Zwykły klucz obcy wtedy odmówi, a CASCADE skasuje świeże zamówienie. Najprościej od razu spróbować usunąć i obsłużyć odmowę 23503.',
    33: 'To zwykła reguła, nie awaria, więc „spróbuj za kilka minut” nic nie da. Treść wyjątku zostaw w logu, bo zdradza nazwy tabel i kluczy.',
    34: 'Numer w żądaniu każdy może podmienić, także numer właściciela. Warunek AND wlasciciel = ? sprawdza to w bazie, w tym samym poleceniu. Ukryty przycisk niczego nie zabrania.',
    35: 'Przy 404 ktoś, kto zgaduje numery, nie dowie się nawet, które są zajęte. Prawdziwy powód możesz zapisać w logu, żeby zauważyć takie próby.',
    36: 'Usuniętego zasobu nie ma co odsyłać, więc odpowiedź jest pusta. „Nie znaleziono” to 404, a gdy praca dopiero ruszy w tle, pasuje 202.',
    37: 'Idempotentność dotyczy skutku, a nie kodu odpowiedzi. Po jednym i po pięciu żądaniach zasobu nie ma. PUT też jest idempotentny, a zwykły POST nie.',
    38: 'GET ma tylko czytać. Znane są przypadki, gdy robot „przeklikał” wszystkie linki „usuń”. Użyj DELETE albo formularza POST z tokenem CSRF.',
    39: 'NULL znaczy „czynny”, a data mówi, od kiedy wiersz leży w koszu. Sama flaga nie pozwoli usunąć „starszych niż 30 dni” ani powiedzieć, kiedy to było.',
    40: 'Baza sama nie sprząta. Zadanie okresowe usuwa wiersze ze starą datą usunięcia, najlepiej porcjami. Sprzątanie przy odczycie spowolniłoby każdą stronę.',
    41: 'Widok ma warunek w środku, więc nie da się go pominąć. W Hibernate podobnie działa @SQLRestriction albo wbudowane @SoftDelete. Indeks przyspiesza, ale niczego nie ukrywa.',
    42: 'W PostgreSQL to indeks UNIQUE z WHERE. Bez UNIQUE dwa żądania naraz założą dwa czynne konta z tym samym adresem, a sprawdzenie w Javie tego nie zatrzyma.',
    43: 'UPDATE też łamie UNIQUE: w chwili przywrócenia oba konta byłyby czynne. Poproś o inny adres albo zaproponuj połączenie kont, bo baza sama tego nie zrobi.',
    44: 'Klucz obcy sprawdza tylko, czy wiersz jest w tabeli, a w koszu nadal jest. Czynność klienta sprawdza program, np. warunkiem w INSERT … SELECT.',
    45: 'Każdy z dostępem do bazy dalej je przeczyta, trafią też do kopii i raportów. Trzeba je naprawdę usunąć albo trwale zamazać.',
    46: 'Dane, na które nie ma podstawy, znikają od razu. Faktura musi mieć nabywcę, więc zostaje na czas wymagany prawem. Zakres ustala prawnik lub księgowość.',
    47: 'Np. imię „usunięty”, e-mail „usuniety-17”. Jeśli da się to odwrócić, choćby hasłem w konfiguracji, dane nadal są osobowe.',
    48: 'DELETE działa tylko na bieżącą bazę. Dlatego kopie mają termin ważności, a do logów nie wpisuje się danych osobowych. Pamięć podręczną czyścisz od razu.',
    49: 'Jeden wielki DELETE długo trzyma blokady i zapełnia dziennik bazy, a przerwany cofa się tak samo długo. Porcje dają innym pracować i można je przerwać.',
    50: 'DELETE nie ma tam LIMIT, ale podzapytanie już tak. TOP to zapis z SQL Servera, a LIMIT przy DELETE znają MySQL i H2. setMaxRows() ogranicza tylko odczyt.',
    51: 'Zero znaczy, że nie ma już pasujących wierszy. U nas 300 000 wierszy po 10 000 to 30 porcji, ale z góry tej liczby nie zgadniesz, bo danych przybywa.',
    52: 'Tabela podzielona na części pozwala wyrzucić miesiąc jednym poleceniem, bez przeglądania wierszy i poprawiania indeksów. DELETE robi to wiersz po wierszu.',
    53: 'Baza musi sprawdzić, czy ktoś wskazuje na klienta, a bez indeksu przegląda wszystkie zamówienia. PostgreSQL nie zakłada takiego indeksu sam, a MySQL tak.',
    54: 'Dlatego jest szybki. Bierze za to mocną blokadę i zwykle nie działa, gdy inne tabele wskazują na tę: H2 odmówił nam nawet wtedy, gdy tabela zamówień była osobno.',
    55: 'W MySQL i Oracle TRUNCATE zatwierdza transakcję od razu, w H2 rollback() też go nie cofa. Sprawdź to dla swojej bazy, zanim mu zaufasz.',
    56: 'Puste miejsca porządkuje VACUUM, a baza wkłada w nie nowe wiersze. Dysk zwykle oddaje dopiero VACUUM FULL, który na ten czas blokuje tabelę.',
    57: 'Po błędzie zostanie najwyżej zbędny plik, który posprząta zadanie nocne. Odwrotnie miałbyś wpis wskazujący na nic. Transakcja bazy nie obejmuje plików.',
    58: 'Druga czeka na pierwszą, a potem nie ma już czego usunąć i dostaje 0: tak wyszło też w naszej próbie. Osobny SELECT wpuściłby obie.',
    59: 'Zmiana i usunięcie blokują ten sam wiersz. Jeśli usunięcie wygra, późniejszy UPDATE poczeka i zmieni 0 wierszy. Wyjątku nie będzie, więc sprawdź liczbę.',
    60: 'Wiersza nie ma, więc nic nie pasuje do WHERE id = ?. Powiedz Markowi, że klient został usunięty, zamiast pisać „zapisano”.',
    61: 'Po usunięciu nie ma skąd jej wziąć, a executeUpdate() oddaje tylko liczbę. Transakcja pilnuje, żeby nie było wpisu bez usunięcia ani odwrotnie.',
    62: 'Uruchamiasz to przez executeQuery() i czytasz jak SELECT. Przydaje się do historii i do kolejek zadań. W H2 to samo daje SELECT … FROM OLD TABLE (DELETE …).',
    63: 'Bez niej po awarii między krokami dane są w obu tabelach. Przy odwrotnej kolejności nie ma ich nigdzie. Szybkość ani numery nie mają tu znaczenia.',
    64: 'Między poleceniami mógł przybyć nowy zamknięty wiersz, a wtedy zginie bez kopii. Usuwaj po numerach, które naprawdę są w archiwum.',
    65: 'Podzapytanie wybiera po jednym numerze na adres, a reszta to powtórki. Warunek z HAVING usunąłby też najstarszy wpis. Na koniec załóż UNIQUE, żeby nie wróciły.',
    66: 'NOT IN z choć jednym NULL na liście nie usunie nikogo. <> ANY usunie prawie wszystkich, bo wystarczy, że id różni się od jednego z numerów.',
    67: 'Tyle znaków zapytania, ile numerów, bo jeden ? to jedna wartość. Tekst „1,2,3” nie zamieni się w listę. Dla pustej listy zakończ wcześniej, bo IN () zwykle jest błędem.',
    68: 'Baza nie wie, że te liczby mają iść po kolei. Zrób to w tej samej transakcji. Jeśli liczy się tylko kolejność, dziura w niczym nie przeszkadza.',
    69: 'Dziury robi też wycofany INSERT, więc zakaz usuwania nie wystarczy. Błędną fakturę się koryguje drugą fakturą, a nie kasuje.',
    70: 'Anulowane zamówienie nadal było złożone. Status „anulowane” mówi prawdę, a brak wiersza ją ukrywa i psuje raporty. Sesja nie jest takim zdarzeniem.',
    71: 'Warunek zostawia sesję, z której przyszło żądanie. Bez niego osoba wylogowałaby też siebie. WHERE kod = ? zrobiłoby odwrotnie, a TRUNCATE wylogowałby wszystkich klientów.',
    72: 'Jeśli ktoś ukradł sesję, straci dostęp, a zmiana hasła zwykle z tego powodu się odbywa. Stary link do zmiany hasła też nie może już działać.',
    73: 'O ważności decyduje warunek przy odczycie, np. wazna_do > CURRENT_TIMESTAMP. DELETE tylko robi porządek, więc spóźnione sprzątanie nikomu nie szkodzi.',
    74: 'Od dzieci do rodziców, tak samo jak w programie. W PostgreSQL wystarczy TRUNCATE … CASCADE, ale tylko na bazie testowej. Złapany wyjątek zostawi stare dane.',
    75: 'Po usunięciu wszystkiego też zostanie zero wierszy, więc test będzie zielony. Dodaj drugą notatkę i cudzą, a potem sprawdź, że zostały. Resztę błędów zdradzi wyjątek.',
    76: 'Konkret pozwala zauważyć pomyłkę: nazwę, liczbę i to, co zniknie przy okazji. Ogólne pytanie każdy klika bez czytania.',
    77: 'Kosz robi to tanio: „Cofnij” tylko czyści datę usunięcia. Pytanie zostaw dla rzeczy nieodwracalnych, bo zadawane zawsze przestaje działać.',
    78: 'Każde konto dostaje tylko to, czego potrzebuje. Zasady w kodzie da się ominąć, np. przez SQL injection, a uprawnień w bazie nie tak łatwo.',
    79: 'Dawniej leciał EmptyResultDataAccessException, więc stare porady każą go łapać. Metoda jest void: jeśli chcesz oddać 404, najpierw sprawdź, czy wiersz jest.',
    80: 'Przy tysiącu dzieci to tysiąc poleceń. Baza zrobi to sama, jednym poleceniem z zewnątrz, ale nie uruchomi metod @PreRemove i Hibernate o tym nie wie.',
    81: 'Pozycja bez zamówienia jest „sierotą”. Bez tego ustawienia sama zmiana listy nie kasuje wiersza. Uważaj na podmianę całej listy: to też usuwanie sierot.',
    82: 'Indeks przyspiesza znalezienie wiersza, ale wpis w każdym z ośmiu trzeba potem usunąć albo posprzątać. Nieużywane indeksy tylko kosztują.',
    83: 'Taki indeks jest mały, bo pomija kosz. W PostgreSQL to CREATE INDEX … WHERE usuniety_o IS NULL. Zmiana daty na flagę nie zmniejszy tabeli ani o jeden wiersz.',
    84: 'Po usunięciu z bazy trzeba usunąć też kopie: wyszukiwarkę, pamięć podręczną i pliki. Klucze obce ani kaskada tam nie sięgają.',
    85: 'Najpierw commit(), potem wiadomość. Pewniejszy sposób to zapis zadania „wyślij” w tej samej transakcji: wtedy znika razem z nią albo razem z nią zostaje.',
    86: 'Dla pustego tekstu wzorzec to samo %, które pasuje do wszystkich niepustych nazw. Przy znaku = pusta wartość trafi najwyżej w pusty kod. Sprawdź ją przed DELETE.',
    87: 'Brak filtra ma kończyć program błędem, a nie szerszym usuwaniem. Baza widzi poprawne polecenie i nie zgadnie zamiaru. Pomaga też limit liczby wierszy i rollback().',
    88: 'Testy nie powinny znać hasła do prawdziwej bazy. Wtedy pomyłka w adresie kończy się odmową, a nie szkodą. Uwaga i BEGIN pomagają, ale kiedyś zawiodą.',
    89: 'Nazwa ma mówić, że dane zostają. Po delete() ktoś uzna, że dane osobowe zniknęły, a updateDate() nie powie, że notatka przestanie być widoczna.',
    90: 'Awarię zgłasza wyjątek. Dzięki temu wywołujący nie pomyli „nie ma” z „nie wiadomo”: pierwsze zamieni na 404, a drugie na 500.',
    91: 'Dobra odpowiedź wymienia koszty kosza: warunek wszędzie, UNIQUE, rosnącą tabelę i dane osobowe. „Zawsze” w takiej rozmowie brzmi jak brak doświadczenia.',
    92: 'DELETE usuwa wybrane wiersze, TRUNCATE opróżnia tabelę, a po DROP trzeba ją tworzyć od nowa, razem z kolumnami, kluczami i indeksami.',
    93: 'Wszystko, co zrobiło polecenie, należy do transakcji: kaskada, wyzwalacze i zmiany w indeksach. Sprawdziliśmy to w H2: wróciły wszystkie zamówienia.',
    94: 'Podobnie działa domyślne NO ACTION. W PostgreSQL to drugie pozwala odłożyć sprawdzenie na koniec transakcji. Usuwa dzieci CASCADE, a NULL wpisuje SET NULL.',
    95: 'Bez tego klucz obcy odmówi, a przy CASCADE zniknęłaby cała gałąź firmy: podwładni, ich podwładni i tak do samego dołu, przy wyniku 1.',
    96: 'Produkty przez cały czas mają kategorię, a błąd w połowie cofa oba kroki. CASCADE skasowałby je razem z nią, a wpisane na nowo dostałyby inne numery.',
    97: 'Zerwane połączenie oznacza rollback, więc wiersz znowu jest widoczny i weźmie go ktoś inny. E-mail wysłany przed awarią może przez to wyjść drugi raz.',
    98: 'Bez commit wystarczy rollback(). Po nim każda nowa zmiana utrudnia odtwarzanie z kopii. Wgranie całej kopii skasowałoby zaś dzisiejszą pracę wszystkich.',
    99: 'Nikt do nich nie wróci i nic nie dokumentują. Pozostałe są dowodem tego, co się wydarzyło, więc dostają nowy status albo kolejny wpis.',
    100: 'Dopiero liczba wierszy mówi, co się stało. Przed commit() pomyłkę cofasz jednym poleceniem, a po nim zostaje mozolne odtwarzanie z kopii.',
  },
};

module.exports.nowe = [
  { po: 8, h: 'Prześledź to sam: jedno konto, dwa sposoby', t: 'Usuwamy konto Ali raz na stałe, a raz do kosza. Po każdym kroku pytamy bazę, co widzi zwykły program, a co naprawdę jest w tabeli.\n\n1. **Kosz**: `UPDATE` oddaje 1. Program Ali nie pokazuje, ale wiersz jest.\n2. **Drugie kliknięcie** oddaje 0. Data usunięcia zostaje ta pierwsza.\n3. **Nowe konto na ten sam e-mail**: 23505. „Duch” trzyma adres.\n4. **Przywrócenie** działa, bo nic nie zginęło.\n5. **`DELETE`**: wiersza nie ma nigdzie. Ponowne usunięcie oddaje 0, a nowe konto z tym adresem przechodzi.\n6. **Klient z zamówieniem**: `DELETE` kończy się kodem 23503. Baza nie pozwala zostawić zamówienia bez właściciela.', k: String.raw`import java.sql.*;

static String zrob(Connection c, String sql) {
    try (Statement s = c.createStatement()) {
        return String.valueOf(s.executeUpdate(sql));
    } catch (SQLException e) {
        return "błąd " + e.getSQLState();
    }
}

static String stan(Connection c) throws SQLException {
    try (Statement s = c.createStatement(); ResultSet r = s.executeQuery(
            "SELECT COUNT(*), COUNT(*) FILTER (WHERE usuniete_o IS NULL) FROM konta")) {
        r.next();
        return "widać " + r.getInt(2) + ", w tabeli " + r.getInt(1);
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:")) {
    zrob(c, "CREATE TABLE konta (id INT AUTO_INCREMENT PRIMARY KEY, email VARCHAR(20) UNIQUE, usuniete_o TIMESTAMP)");
    zrob(c, "CREATE TABLE zamowienia (nr INT PRIMARY KEY, konto_id INT REFERENCES konta (id))");
    zrob(c, "INSERT INTO konta (email) VALUES ('ala@x.pl'), ('olek@x.pl')");
    zrob(c, "INSERT INTO zamowienia VALUES (10, 2)");

    String kosz = "UPDATE konta SET usuniete_o = CURRENT_TIMESTAMP WHERE email = 'ala@x.pl' AND usuniete_o IS NULL";
    String nowe = "INSERT INTO konta (email) VALUES ('ala@x.pl')";
    System.out.println("do kosza: " + zrob(c, kosz) + ", " + stan(c));
    System.out.println("drugi raz: " + zrob(c, kosz));
    System.out.println("nowe konto: " + zrob(c, nowe));
    System.out.println("przywróć: " + zrob(c, "UPDATE konta SET usuniete_o = NULL WHERE email = 'ala@x.pl'") + ", " + stan(c));

    String naStale = "DELETE FROM konta WHERE email = 'ala@x.pl'";
    System.out.println("DELETE: " + zrob(c, naStale) + ", " + stan(c));
    System.out.println("drugi raz: " + zrob(c, naStale));
    System.out.println("nowe konto: " + zrob(c, nowe));
    System.out.println("Olek z zamówieniem: " + zrob(c, "DELETE FROM konta WHERE email = 'olek@x.pl'"));
}
// do kosza: 1, widać 1, w tabeli 2
// drugi raz: 0
// nowe konto: błąd 23505
// przywróć: 1, widać 2, w tabeli 2
// DELETE: 1, widać 1, w tabeli 1
// drugi raz: 0
// nowe konto: 1
// Olek z zamówieniem: błąd 23503`,
    grafika: { plik: 't-usun-czy-kosz', svg: ['tabele', { title: 'DELETE czy kosz?', alt: 'Tabela porównuje usunięcie na stałe i kosz. Po DELETE pomyłki nie cofniesz bez kopii, e-mail jest wolny, dane osobowe znikają, a zapytania są proste. Kosz pozwala cofnąć pomyłkę, ale trzyma e-mail i dane, a każde zapytanie wymaga warunku.', note: 'Wybierz według tego, co boli bardziej: pomyłka czy dane, które zostały.', tables: [{ name: 'Porównanie', cols: ['pytanie', 'DELETE', 'kosz'], rows: [['czy cofnę pomyłkę?', 'tylko z kopii', 'tak'], ['czy e-mail jest wolny?', 'tak', 'nie, bez dodatkowej reguły'], ['czy dane osobowe znikły?', 'tak', 'nie'], ['czy odczyt jest prosty?', 'tak', 'warunek w każdym zapytaniu'], ['czy tabela maleje?', 'tak', 'dopiero po sprzątaniu']], cell: { '0,1': 'no', '0,2': 'ok', '1,1': 'ok', '1,2': 'no', '2,1': 'ok', '2,2': 'no', '3,1': 'ok', '3,2': 'host', '4,1': 'ok', '4,2': 'host' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: usuwanie klienta i nocne sprzątanie', t: 'Klient klika „Usuń konto”. Program próbuje usunąć je na stałe, a gdy są zamówienia, zamazuje dane osobowe i zostawia wiersz. Osobne zadanie sprząta stare sesje porcjami.\n\n1. **Najpierw próba `DELETE`.** Nie pytamy wcześniej, czy klient ma zamówienia, bo mogłyby pojawić się pomiędzy. Decyduje kod 23503.\n2. **Zamazanie.** Imię i e-mail znikają naprawdę, a numer zostaje, żeby zamówienie miało na co wskazywać. Nowy „adres” zawiera numer, więc `UNIQUE` nie przeszkadza, a prawdziwy adres jest znowu wolny.\n3. **Sprzątanie porcjami** po 1000. Między porcjami inni mogą pracować.\n4. **Koniec** poznajemy po porcji mniejszej niż 1000, a nie po liczbie policzonej na początku.\n5. **Granica czasu** jest parametrem ustalonym raz. Gdyby liczyć ją od nowa w każdej porcji, sprzątanie goniłoby własny ogon.\n6. **Bezpiecznik** na liczbę porcji. Zadanie nigdy nie wpadnie w pętlę bez końca.', k: String.raw`import java.sql.*;

static int zmien(Connection c, String sql, Object... wartosci) throws SQLException {
    try (PreparedStatement p = c.prepareStatement(sql)) {
        for (int i = 0; i < wartosci.length; i++) p.setObject(i + 1, wartosci[i]);
        return p.executeUpdate();
    }
}

static String usunKonto(Connection c, int id) throws SQLException {
    try {
        return zmien(c, "DELETE FROM klienci WHERE id = ?", id) == 1 ? "usunięte na stałe" : "nie ma takiego konta";
    } catch (SQLException e) {
        if (!"23503".equals(e.getSQLState())) throw e;
        zmien(c, "UPDATE klienci SET imie = 'usunięty', email = ? WHERE id = ?", "usuniety-" + id, id);
        return "ma zamówienia, dane zamazane";
    }
}

static List<Integer> sprzataj(Connection c, LocalDateTime granica, int porcja) throws SQLException {
    List<Integer> porcje = new ArrayList<>();
    c.setAutoCommit(false);
    try {
        for (int i = 0; i < 100; i++) {                                // bezpiecznik
            int usuniete = zmien(c, """
                    DELETE FROM sesje WHERE id IN (
                        SELECT id FROM sesje WHERE wygasa < ? ORDER BY id LIMIT ?)""", granica, porcja);
            c.commit();                                                // inni mogą teraz pracować
            porcje.add(usuniete);
            if (usuniete < porcja) break;
        }
        return porcje;
    } catch (SQLException e) {
        c.rollback();
        throw e;
    } finally {
        c.setAutoCommit(true);
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20), email VARCHAR(30) UNIQUE)");
    s.execute("CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient_id INT NOT NULL REFERENCES klienci (id))");
    s.execute("INSERT INTO klienci VALUES (1, 'Ala', 'ala@x.pl'), (2, 'Olek', 'olek@x.pl')");
    s.execute("INSERT INTO zamowienia VALUES (10, 2)");
    for (int id : List.of(1, 2, 3)) System.out.println("konto " + id + ": " + usunKonto(c, id));
    System.out.println("nowe konto Olka: " + zmien(c, "INSERT INTO klienci VALUES (4, 'Olek', 'olek@x.pl')"));
    try (ResultSet r = s.executeQuery("SELECT z.nr, k.imie FROM zamowienia z JOIN klienci k ON k.id = z.klient_id")) {
        while (r.next()) System.out.println("zamówienie " + r.getInt(1) + ", klient: " + r.getString(2));
    }

    s.execute("CREATE TABLE sesje (id INT PRIMARY KEY, wygasa TIMESTAMP)");
    s.execute("""
            INSERT INTO sesje SELECT x, CASE WHEN x <= 2300 THEN TIMESTAMP '2026-01-01 00:00:00'
                                             ELSE TIMESTAMP '2026-12-31 00:00:00' END FROM SYSTEM_RANGE(1, 2500)""");
    System.out.println("porcje: " + sprzataj(c, LocalDateTime.of(2026, 6, 1, 0, 0), 1000));
    try (ResultSet r = s.executeQuery("SELECT COUNT(*) FROM sesje")) {
        r.next();
        System.out.println("ważne sesje: " + r.getInt(1));
    }
}
// konto 1: usunięte na stałe
// konto 2: ma zamówienia, dane zamazane
// konto 3: nie ma takiego konta
// nowe konto Olka: 1
// zamówienie 10, klient: usunięty
// porcje: [1000, 1000, 300]
// ważne sesje: 200` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **23503 przy usuwaniu.** Coś jeszcze wskazuje na ten wiersz. Nazwa klucza w komunikacie powie co.\n- **Zniknęło więcej, niż miało.** Gdzieś jest `ON DELETE CASCADE` albo za szeroki `WHERE`.\n- **„E-mail zajęty”, choć konta nie widać.** Wiersz leży w koszu.\n- **Usunięte rzeczy wracają w raporcie.** Zapytanie bez warunku na kosz.\n- **`DELETE` trwa minuty.** Klucz obcy w innej tabeli nie ma indeksu.\n- **Po usunięciu miliona wierszy plik bazy się nie zmniejszył.** To normalne: baza użyje tego miejsca ponownie.\n- **Klient prosił o usunięcie danych, a są w kopii i w logach.** Zaplanuj, kiedy kopie wygasają, i nie loguj danych osobowych.' },
];
