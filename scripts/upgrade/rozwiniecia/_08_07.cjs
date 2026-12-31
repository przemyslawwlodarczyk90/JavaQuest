// 08/07 normalizacja: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Sklep prowadzi sprzedaż w jednym arkuszu. Adres Ali jest w nim w 40 wierszach. Ala się przeprowadza, ktoś poprawia 39 z nich i nikt już nie wie, gdzie wysłać paczkę. Normalizacja to układ tabel, w którym każdy fakt jest zapisany raz.\n\nPo tej lekcji będziesz umieć:\n\n- rozpoznać trzy kłopoty jednego arkusza,\n- sprawdzić tabelę trzema pytaniami: 1NF, 2NF i 3NF,\n- rozbić stary arkusz bez gubienia danych,\n- powiedzieć, kiedy powtórka jest w porządku.' },
    2: { t: '- Zmiana: ten sam adres trzeba poprawić w wielu miejscach.\n- Dodawanie: nowego produktu nie zapiszesz, dopóki ktoś go nie kupi.\n- Usuwanie: kasujesz jedyne zamówienie i razem z nim znika klient.\n\nPodręczniki mówią na nie: anomalia aktualizacji, wstawiania i usuwania. Źródło wszystkich trzech jest jedno: kilka różnych rzeczy w jednym wierszu. Miejsce na dysku to najmniejszy kłopot, bo jest tanie. Dwie wersje prawdy kosztują więcej.' },
    3: { t: 'Numer do hydraulika zapisany na dziesięciu karteczkach w całym domu? Gdy się zmieni, któraś zostanie stara. Lepiej jedna kartka na lodówce, a wszędzie indziej: „patrz lodówka”. W bazie „patrz” to klucz obcy. Przy czytaniu idziesz po numer do lodówki, czyli robisz `JOIN`.' },
    4: { t: 'Nazwy 1NF, 2NF i 3NF brzmią groźnie, ale to trzy proste pytania. Czy w komórce jest jedna wartość? Czy kolumna zależy od całego klucza? Czy nie zależy od innej zwykłej kolumny? Każdy stopień zakłada poprzedni.\n\n„Zależy” znaczy: znając jedno, znasz drugie. Znasz numer produktu, więc znasz jego nazwę:' },
    5: { t: 'Klient, produkt i zakup to trzy różne rzeczy, a są w jednym wierszu. Zauważ, że klient i e-mail zawsze pojawiają się razem, podobnie jak produkt i cena. Takie grupy kolumn to podpowiedź, jakie tabele z tego powstaną:' },
    6: { t: 'Zmiana e-maila to teraz jeden wiersz. Produkt istnieje, zanim ktoś go kupi, a usunięcie zamówienia nie rusza klienta. Jedna rzecz tylko wygląda na powtórkę: `cena_zakupu`. To osobny fakt, bo cena w sklepie jutro się zmieni, a klient zapłacił dzisiejszą:' },
    7: { t: 'Dane przenoś, zanim cokolwiek usuniesz. Najpierw rozstrzygnij sprzeczności, bo dwie wersje adresu dadzą dwóch klientów. Potem kopiuj w kolejności: klienci, produkty, zamówienia, pozycje. Stary arkusz zostaw tylko do odczytu, dopóki sumy się nie zgodzą:' },
    8: { t: 'Te zapytania pokażą, czy fakt jest zapisany w kilku wersjach. Pusty wynik nie jest jednak dowodem na zawsze. Mówi tylko, że w tych danych nie ma sprzeczności. O tym, co od czego zależy, decyduje sens, więc zapytaj kogoś, kto zna sklep:' },
    11: { t: 'Trzy stałe słowa, a już dwa dodatkowe łączenia. Każdy odczyt jest dłuższy, a żaden z trzech kłopotów nie został rozwiązany. Podział ma sens dopiero wtedy, gdy wydzielona rzecz ma własne cechy albo zmienia się niezależnie:' },
    12: { t: 'Imię to cecha klienta, a trzy stałe słowa wystarczy sprawdzić. `CHECK` zatrzyma literówkę tak samo dobrze jak osobna tabela, a stan widać od razu w wierszu. Gdy listę zacznie zmieniać kierownik sklepu, wrócisz do osobnej tabeli:' },
  },
  o: {
    7: { D: 'Czy każda wartość ma drugą kopię' },
    9: { B: 'Czy nazwy kolumn są jednoznaczne' },
    36: { A: 'Uznam to za zaokrąglenie' },
    42: { D: 'Od usunięcia rzadkich kolumn' },
    43: { D: 'Przeniesienie bazy do arkusza' },
    44: { A: 'Jaki typ ma ta kolumna', D: 'Czy kolumna stoi na końcu tabeli' },
    46: { D: 'Tabela widoczna tylko dla administratora' },
    48: { C: 'Jaką nazwę nadać kolekcji', D: 'Czy JSON zapisze polskie litery' },
    53: { B: 'Dane są zaszyfrowane', C: 'Raport sam się posortuje', D: 'Baza uzupełni brakujący e-mail' },
    59: { A: 'Czy baza ma dość połączeń', B: 'Czy zgadza się wersja Javy' },
    64: { D: 'Gdy odpowiedzi jest mniej niż 40' },
    70: { B: 'Czemu nie jest kluczem głównym', D: 'Czy ma adnotację @Column' },
    77: { A: 'Podwyżka cen w trakcie migracji' },
    79: { D: 'Nie, bo dzienniki nie leżą w bazie' },
    81: { C: 'W kolumnie przy karcie, jako sumę' },
    85: { B: 'Czy tabele mają dobre nazwy' },
    87: { D: 'produkt_cena' },
    88: { D: 'Widok zmaterializowany' },
    91: { C: 'Żeby baza zajmowała jeden plik' },
    97: { B: 'Czy raport ma dobry typ wykresu', C: 'Jaką wersję Excela ma szef', D: 'Czy raport jest posortowany' },
  },
  w: {
    1: 'Dzięki temu zmiana adresu to jeden wiersz, a nie czterdzieści. Kopie dla szybkości to coś odwrotnego: denormalizacja. Nazwy i kolejność wierszy nie mają z tym nic wspólnego.',
    2: 'Aktualizacja musi trafić we wszystkie kopie, a jedna pominięta daje dwie wersje prawdy. Baza nie zgłosi błędu, bo dla niej to zwykłe teksty. Zakleszczenie dotyczy czekających na siebie transakcji.',
    3: 'Produkt nie ma własnej tabeli, więc żyje tylko w wierszach zakupów. Sklep nie może przygotować oferty na jutro. Ratowanie się zakupem „na niby” psuje potem raporty.',
    4: 'W jednym wierszu były dwie rzeczy: zamówienie i klient, a DELETE usuwa cały wiersz. Nikt tego nie zauważy, aż ktoś zechce do Olka napisać. Klient potrzebuje własnej tabeli.',
    5: 'Lista „111,222” utrudnia szukanie, liczenie i kontrolę, bo baza widzi jeden tekst. NULL jest dozwolony, to po prostu brak. Liczby tabel żadna postać nie narzuca.',
    6: 'W jednej komórce są dwie wartości. Przenieś je do osobnych wierszy: klient_id i telefon. Pusty wiek niczego nie łamie, a e-mail z kropką i małpą to nadal jedna wartość.',
    7: 'W tabeli (zamówienie, produkt) nazwa zależy tylko od produktu, czyli od połowy klucza. Powtórzy się więc w każdym zamówieniu z tym produktem. Liczba sztuk zależy od całej pary i zostaje.',
    8: 'Klucz z jednej kolumny nie ma „połowy”, więc zależność od części nie może się pojawić. Dlatego 2NF sprawdzasz głównie w tabelach pośrednich. Typ klucza i liczba wierszy nic tu nie zmieniają.',
    9: 'Telefon działu zależy od działu, a nie od pracownika, więc jego miejsce jest w tabeli działów. Inaczej zmiana telefonu to poprawka u wszystkich pracowników. Trójka w nazwie to stopień, a nie liczba tabel.',
    10: 'Numer zamówienia wyznacza klienta, a dopiero klient e-mail, więc to droga przez pośrednika. 3NF każe usunąć taki skrót. E-mail znajdziesz przez JOIN, zawsze aktualny.',
    11: 'Raz na każdy zakup, a Ala ma dwa. Przy 40 zakupach byłoby 40 kopii i każdą trzeba by poprawić po przeprowadzce. COUNT liczy tu powtórki, a nie różne miasta.',
    12: 'Ala ma Radom i Lublin, więc COUNT(DISTINCT) daje 2. Olek powtarza to samo miasto i wychodzi 1, a HAVING go odrzuca. Tak znajdziesz sprzeczności przed rozbijaniem arkusza.',
    13: 'DISTINCT patrzy na całą parę: Ala–Radom, Ala–Lublin, Olek–Kielce. Powstałyby dwa wiersze Ali, czyli dwie klientki. Najpierw usuń sprzeczność, a dopiero potem przenoś.',
    14: 'Razem z zakupem zniknęło jego imię i miasto, bo nigdzie indziej ich nie zapisano. COUNT daje 0, a nie NULL, bo liczy wiersze. To dokładnie anomalia usuwania.',
    15: 'Są teraz dwie wersje i z samych danych nie wiadomo, która jest prawdziwa. DISTINCT usunął powtórki, ale Radom i Lublin to różne teksty. Baza niczego nie zgłosiła.',
    16: 'Miasto jest zapisane raz, więc każdy zakup czyta tę samą, nową wartość. Nie ma kopii, którą można pominąć. Jeśli zakup ma pamiętać dawne miasto, trzeba je zapisać osobno, celowo.',
    17: 'Pierwsza kolumna liczy po nowej cenie: 2 × 60 = 120, i kłamie. Klient zapłacił 2 × 45 = 90. Cena z dnia zakupu jest osobnym faktem, więc jej kopia nie łamie normalizacji.',
    18: 'EXCEPT zostawia to, co było w starym, a nie ma w nowym. Szal jest w obu, więc odpada. Pusty wynik w obie strony znaczy, że niczego nie zgubiono ani nie dodano.',
    19: 'Spacja i wielkość liter robią z jednego Radomia trzy: „Radom”, „radom” i „Radom ”. Czwarte to Kielce. Na ekranie spacji nie widać, więc raport wygląda jak zepsuty.',
    20: 'TRIM usuwa spacje, LOWER wyrównuje litery i trzy zapisy stają się jednym. Zostają Radom i Kielce. Lepiej poprawić dane raz i pilnować zapisu, niż czyścić je w każdym zapytaniu.',
    21: 'DISTINCT oddał dwa wiersze: (sklep, 100) i (sklep, 101), a nazwa jest kluczem. Klucz główny wykrył sprzeczność, zanim trafiła do nowej tabeli. To dobra wiadomość, a nie przeszkoda.',
    22: 'Kopia nie zmienia się sama, więc pamięta 80 + 45, a żywa tabela ma już 130. Żadna liczba nie jest zepsuta, tylko mają różny wiek. Podpisz raport: „stan na 3:00”.',
    23: 'Po imieniu wszystkie są jedną osobą, po e-mailu dwiema. a1 występuje dwa razy, więc liczy się raz. Do scalania wybierz to, co naprawdę odróżnia ludzi.',
    24: 'JOIN gubi Olka, bo nie ma on pary, a dwa zakupy Ali DISTINCT skleił w jeden wiersz. Użyj LEFT JOIN, jeśli Olek ma zostać na liście. Dane nie zginęły, tylko pytanie było za wąskie.',
    25: 'Nazwa zależy tylko od produktu, czyli od połowy klucza, więc to złamana 2NF. Liczba sztuk zależy od całej pary. Numer produktu powtarza się w wierszach, ale to tylko wskazanie.',
    26: 'Sala jest taka sama dla wszystkich uczniów kursu, więc zależy tylko od kursu. Zmiana sali to wtedy jeden wiersz. Ocena zostaje, bo należy do pary uczeń i kurs.',
    27: 'Kierownik zależy od działu, a dział to zwykła kolumna, więc jest pośrednik. 2NF nie może być tu złamana, bo kluczem jest sam pracownik. Kierownika przenieś do tabeli działów.',
    28: 'W komórce jest lista, choć technicznie to jeden tekst. Osobne wiersze (osoba_id, hobby) pozwolą znaleźć wszystkich rowerzystów zwykłym znakiem =. Przecinek w danych to dobry sygnał ostrzegawczy.',
    29: 'Mówi się też „zależność funkcyjna” i zapisuje strzałką: kod → poczta. Mówi ona, że poczta mogłaby być w tabeli kodów. W drugą stronę to nie działa: jedna poczta ma wiele kodów.',
    30: 'Formalnie łamie 3NF, ale tabela wszystkich kodów to kłopot, który rzadko się opłaca. Adres i tak wpisuje się w całości. Świadoma decyzja jest w porządku, gorzej, gdy nikt o niej nie wie.',
    31: 'Jedna mówi, ile kosztuje teraz, a druga, ile zapłacił klient. Dziś są równe, ale jutro nie muszą. Sprawdzaj znaczenie, a nie to, czy liczby są akurat takie same.',
    32: 'Ktoś poprawi sztuki z 2 na 3, a wartość dalej pokaże stare 90 zł. Baza nie zna związku między kolumnami. Licz ją w zapytaniu albo użyj kolumny GENERATED.',
    33: 'Szukasz wyjątków: produktów, które mają więcej niż jedną cenę. Pusty wynik znaczy, że w tych danych każdy ma jedną. Czy tak ma być zawsze, powie Ci sklep, a nie zapytanie.',
    34: 'Jutro przyjdzie Ala z innego miasta. O zależności decyduje sens, a nie próbka. Zapytanie potrafi zależność obalić, ale nigdy jej nie udowodni.',
    35: 'Dwa adresy tej samej osoby dadzą dwie osoby albo błąd klucza. Sprzeczności trzeba rozstrzygnąć z kimś, kto zna klientów. Arkusz zostaje do samego końca jako źródło prawdy.',
    36: 'Pewnie jakiś wiersz nie znalazł pary w JOIN, np. przez spację w nazwie. EXCEPT pokaże dokładnie który. Dopisane 45 zł ukryje błąd, a brakujący zakup nadal będzie zagubiony.',
    37: 'Błędy wychodzą często dopiero przy pierwszym raporcie miesięcznym. Do tego czasu odbierz arkuszowi prawo zapisu, żeby nikt nie dopisywał po staremu. Prowadzenie obu naraz to znów dwie kopie prawdy.',
    38: 'W każdej chwili działa jakaś wersja i można się cofnąć. Gdy najpierw przełączysz kod, zapyta o tabele, których nie ma. Usuwanie na początku nie zostawia drogi powrotnej.',
    39: 'Widok łączy nowe tabele i udaje starą, więc raport nie zauważy różnicy. Przywrócona tabela byłaby kopią, której nikt nie odświeża. Raport przepiszesz spokojnie później.',
    40: 'Poprawka „Ala” na „Alicja” zmieniłaby je wszystkim Alom. Imię nie ma własnych cech, więc tabela niczego nie porządkuje, a dokłada JOIN. 3NF jej nie wymaga.',
    41: 'Zmiana stawki to jeden wiersz, a nie tysiące zamówień. Liczba krajów nie ma znaczenia: osobna tabela należy się rzeczy z własnymi cechami. Na fakturze i tak zapisz stawkę z dnia sprzedaży.',
    42: 'Często brakuje jednego indeksu na kluczu obcym i zapytanie spada do kilku milisekund. EXPLAIN pokaże, który to krok. Wielka tabela z kopiami to ostatni krok, bo trzeba ją potem pilnować.',
    43: 'Od bałaganu różni ją to, że wiadomo, gdzie jest oryginał i kto odświeża kopię. Zwykle robi się ją po pomiarze. Klucze i reguły w tabelach zostają.',
    44: 'Bez tego po miesiącu nikt nie wie, której liczbie wierzyć. Może to być jedna transakcja, trigger albo nocne zadanie. Zapisz to w opisie kolumny, a nie tylko w głowie.',
    45: 'Albo zapiszą się obie, albo żadna, więc awaria w połowie niczego nie popsuje. Kopia zmieniana później przez jakiś czas kłamie. Pamiętaj o wszystkich miejscach, które ruszają oryginał.',
    46: 'Zwykły widok liczy wynik przy każdym pytaniu, a ten pamięta gotowy. REFRESH MATERIALIZED VIEW przelicza go od nowa. Do tego czasu pokazuje stare dane, więc pasuje do raportów.',
    47: 'Kłopoty z powtórkami biorą się ze zmian, a tu kopię tworzy jeden proces, zawsze z oryginału. Raport czyta gotowe wiersze. Gdy coś jest źle, poprawia się źródło i ładuje jeszcze raz.',
    48: 'To znów kopie: nazwa siedzi w tysiącu dokumentów. Dla zamówienia bywają zaletą, bo opisują przeszłość. Dla listy „obecne produkty” są kłopotem. Rozstrzygnij to, zanim wybierzesz bazę.',
    49: 'Ludzie zmieniają adresy, więc najnowszy ma największą szansę działać. Reguła musi być zapisana, bo dotyczy tysięcy osób. Reszty nie kasuj od razu, bo bywa, że najnowszy to literówka.',
    50: 'Zapis różni się skrótem i wielkością liter. LOWER załatwi „SZAL”, ale nie zgadnie, że „wełn.” to „wełniany”. Potrzebna jest lista zamian, którą zatwierdzi człowiek.',
    51: 'Przy indeksach na kluczach łączenie kilku tabel trwa zwykle milisekundy. JOIN niczego nie kopiuje na dysk na stałe. Martw się dopiero wtedy, gdy pomiar pokaże kłopot.',
    52: 'Zmiana nazwy produktu w arkuszu dotyka tysięcy wierszy i je blokuje. Po rozbiciu to jeden. Dodanie zamówienia ma za to kilka INSERT-ów zamiast jednego, więc spinasz je transakcją.',
    53: 'W arkuszu literówka „Aal” tworzy nowego klienta bez ostrzeżenia. Klucz obcy odrzuci numer, którego nie ma. Danych za Ciebie jednak nie uzupełni.',
    54: 'Wiek da się policzyć z daty, a zapisany starzeje się sam. Odwrotnie się nie da: z wieku nie odczytasz dnia urodzin. Zawsze zostawiaj tę wartość, z której wynika druga.',
    55: 'Faktura to dokument z przeszłości i ma się nie zmieniać. Kopia albo wersja adresu jest tu więc właściwa. Gdyby wskazywała tylko klienta, przeprowadzka poprawiłaby stare dokumenty.',
    56: 'Kurier jedzie dziś, więc potrzebuje dzisiejszego telefonu, ale paczka z maja pojechała na dawny adres. Przy każdej kolumnie zapytaj: „teraz” czy „wtedy”?',
    57: 'Grupy stają się tabelami: klient, produkt, zamówienie, dostawa. Usuwanie na początku to strata danych, zanim wiesz, co znaczą. Indeksy przyjdą na końcu.',
    58: 'Program nie znajdzie rabatu ukrytego w zdaniu, a trzy kolumny uwag to ten sam worek trzy razy. Notatki są jednak potrzebne ludziom, więc reszty nie usuwaj.',
    59: 'Każda stara tabela i pamięć podręczna to kolejna kopia, którą też trzeba odświeżać. Sprawdź, skąd ekran bierze dane. Zbyt mała pula połączeń dałaby błędy, a nie stary adres.',
    60: 'Powtarza się wskazanie, a nie sam fakt o kliencie. Imię i adres nadal są w jednym miejscu. Normalizacja usuwa powtórzone fakty, a nie powtórzone wartości.',
    61: 'Kod „PL” się nie zmieni, a czytasz go od razu, bez JOIN. Dwa znaki zajmują mniej niż numer INT. Nazwa kraju to co innego: ta powinna być w tabeli krajów.',
    62: 'Dwie tabele czytane zawsze razem to jedna rzecz w dwóch miejscach. Dziel, gdy części mają różne prawa dostępu, rozmiar lub częstotliwość użycia, np. skan dowodu.',
    63: 'Lista w komórce to nadal lista, nawet jeśli są w niej numery, a klucz obcy jej nie obejmie. Numer klienta zapisz w zamówieniu, wtedy lista powstaje sama z zapytania.',
    64: 'Nowe pytanie to wtedy nowy wiersz, a nie zmiana tabeli i kodu. Łatwiej też policzyć średnią dla każdego. Stała ankieta z trzema pytaniami spokojnie może mieć trzy kolumny.',
    65: 'Klient, e-mail i adres zawsze pojawiają się trójkami, więc opisują osobną rzecz. Znajdziesz to, sortując arkusz po jednej z kolumn. Nazwy i typy tego nie zdradzą.',
    66: 'Powtarza się budowa, a nie fakt: adres klienta to nie adres dostawcy. Normalizacja nie zabrania podobnych tabel. Ta sama firma w obu rolach to osobna rozmowa.',
    67: 'Najpierw klient, potem zamówienie, na końcu pozycje, i wszystko w jednej transakcji. Sprzeczności jest za to mniej. Raporty nadal zrobisz, najwyżej z widokiem.',
    68: 'Dotyczą rzadkich przypadków, np. z kilkoma nakładającymi się kluczami. Nie zastępują 3NF, tylko ją zaostrzają. Baza niczego z tego nie sprawdza, to rady dla projektanta.',
    69: 'Klucz: 1NF, cały klucz: 2NF, tylko klucz: 3NF. To zdanie wystarczy na rozmowie i w pracy. O liczbie tabel ani o NULL normalizacja nic nie mówi.',
    70: 'Jeśli to adres, na który wysłano potwierdzenie, kopia ma sens. Jeśli obecny, trzeba brać go z klienta. Dobra nazwa rozwiewa wątpliwość: emailAtPurchase.',
    71: 'Hibernate zakłada tabelę z numerem encji i jedną wartością w wierszu. W bazie zachowana jest więc 1NF, choć w kodzie to zwykła lista. Tekst po przecinku trzeba by zrobić własnym konwerterem.',
    72: 'Pytanie pokazuje kłopot lepiej niż definicja: trzeba poprawić każdą tabelę i żadnej nie pominąć. Zakaz bez powodu wróci za miesiąc. Wygodę odczytu da widok albo gotowa metoda.',
    73: 'Arkusz wygrywa w jednym: czytaniu gotowego wiersza. Po rozbiciu ten sam wygląd da widok. Pozostałe trzy są w arkuszu trudniejsze, a produktów bez zakupów nie ma tam w ogóle.',
    74: 'Dla bazy to dwa różne teksty, więc DISTINCT ich nie sklei. TRIM i wspólna wielkość liter załatwią większość, a UNIQUE na e-mailu złapie resztę. Po fakcie trzeba by scalać też ich zamówienia.',
    75: 'Jedna Ala zobaczy zakupy drugiej, a to także wyciek danych osobowych. Rozdzielić je potem prawie się nie da. Scalaj po e-mailu lub numerze, a wątpliwe pary pokaż człowiekowi.',
    76: 'JOIN zwraca każdą pasującą parę, a do tego zamówienia pasują dwie klientki. Klucz główny na numerze zgłosi wtedy błąd, i dobrze. Łącz po czymś, co jest unikalne.',
    77: 'Każdy zakup policzył się podwójnie, bo miał dwie pary po drugiej stronie. Sprawdź, czy kolumna z ON jest unikalna. Zły typ zmieniłby grosze, a nie dokładnie dwa razy całość.',
    78: 'Nowy wiersz niczego starego nie rusza. Ale i on kopiuje e-mail jeszcze raz, więc przepisanie z literówką zrobi nową osobę. Pozostałe trzy to dokładnie trzy anomalie.',
    79: 'Po usunięciu lub zmianie loginu wpis nadal ma mówić, kto wtedy kliknął. Kłopoty z kopiami biorą się ze zmian, a dziennika nikt nie poprawia. To powtórka celowa.',
    80: 'DELETE dnia i INSERT z sumą w jednej transakcji można bezpiecznie powtarzać, a wynik zawsze będzie dobry. Ręcznie dodana kwota policzy się drugi raz przy następnym przeliczeniu.',
    81: 'Bez daty przy każdej porcji nie wiadomo, które punkty wygasły. Jedna suma tego nie odda, a lista w tekście łamie 1NF. Stan karty to SUM z wierszy młodszych niż rok.',
    82: 'Zmiana banku nie może zmienić starych faktur, bo klient ma je już w ręku. Numer jest częścią dokumentu, tak jak cena i adres. W ustawieniach trzymaj tylko obecny, do nowych.',
    83: 'Program może wskazać sprzeczność, ale prawdy nie zna, a programista by zgadywał. Przygotuj listę par do sprawdzenia. Do tego czasu nie usuwaj żadnej wersji.',
    84: 'Pytaj, jaki kłopot rozwiązuje dany podział. Jeśli żadnego, zostaw. Wyższe postacie danych nie psują, tylko rozdrabniają je na tabele, które i tak zawsze łączysz.',
    85: 'Sama suma może się zgodzić przypadkiem, gdy dwa błędy się znoszą. Kilku losowych klientów porównaj pole po polu. To, że strona się otwiera, mówi tylko, że tabele istnieją.',
    86: 'To anomalia usuwania: wiersz opisywał i zakup, i produkt. Baza zrobiła dokładnie to, o co ją poproszono. Produkt potrzebuje własnej tabeli, wtedy przeżyje każde zamówienie.',
    87: 'Mówi od razu, że to cena z tamtego dnia, i nikt jej nie „posprząta” jako zbędnej kopii. cena2 i cena_kopia wręcz się o to proszą. Dobra nazwa zastępuje komentarz.',
    88: 'Program pamięta stan z chwili wczytania i nie wie o zmianie w bazie. Dla walut wystarczy odświeżyć raz dziennie albo przy starcie. Dla cen to może być za rzadko.',
    89: 'Zapytanie zwraca wiersze, w których obie liczby się różnią. Wynik inny niż pusty to sygnał: napraw i znajdź, kto zapisał tylko w jednym miejscu. Klient zauważy to na końcu.',
    90: 'Liczba tabel nie jest celem. Celem jest jeden zapis każdego faktu. Mały sklep może mieć pięć tabel, a duży pięćdziesiąt, i oba układy mogą być dobre.',
    91: 'Dodaj trzy kłopoty: przy zmianie, dodawaniu i usuwaniu, najlepiej na przykładzie Ali z czterdziestoma adresami. Zapytania bywają przez to nawet dłuższe, i warto to uczciwie powiedzieć.',
    92: 'Pracownik wyznacza dział, a dział telefon, więc telefon zależy przez pośrednika. Lista w komórce łamie 1NF, więc to przykład na inne pytanie. Powiedz też, jak to naprawić: tabela działów.',
    93: 'Pokaż kolejność: najpierw plan zapytania i indeks, dopiero potem kopia. Osobno wspomnij o danych historycznych, bo to nie jest denormalizacja. Tani dysk nie naprawi dwóch wersji prawdy.',
    94: 'Klucze obce to właśnie sposób na łączenie rozbitych tabel, więc im wyższa postać, tym jest ich więcej. Pozostałe trzy zdania to krótkie definicje, które warto zapamiętać.',
    95: 'Sztuki i cena zakupu zależą od całej pary. W drugiej nazwa zależy od samego produktu, w trzeciej e-mail od klienta, a w czwartej jest lista. To kolejno złamane 2NF, 3NF i 1NF.',
    96: 'JOIN pokazałby nowe nazwisko od razu, więc lista czyta własną kopię. Ustal, czy ma pokazywać stan z dnia zakupu, czy obecny. Dopiero wtedy wiadomo, czy to w ogóle błąd.',
    97: 'Raport zwykle czyta kopię zrobioną w nocy albo w piątek, a system żyje dalej. Podpis „stan na” kończy większość takich zgłoszeń. Jeśli daty się zgadzają, szukaj różnicy w warunkach.',
    98: 'Każdy krok da się powtórzyć, dopóki stary arkusz istnieje. Kto usuwa go wcześniej, nie ma z czym porównać sum. Sprzeczności rozstrzygaj przed przenoszeniem, bo potem są już w dwóch tabelach.',
    99: 'Pierwszy opisuje przeszłość i ma się nie zmieniać: paczka pojechała właśnie tam. Pozostałe trzy zestarzeją się przy pierwszej zmianie, a ktoś zapomni je poprawić.',
    100: 'Przy każdej kolumnie zapytaj: od czego zależy ta wartość? Cena z dnia zakupu nie jest błędem, a tabela imion nie jest postępem. Liczy się to, czy fakt może sobie zaprzeczyć.',
  },
};

module.exports.nowe = [
  { po: 8, h: 'Prześledź to sam: trzy kłopoty na żywo', t: 'W arkuszu są cztery zakupy. Wykonujemy trzy zwykłe czynności i po każdej patrzymy, co się zepsuło.\n\n1. **Zmiana.** Pracownik poprawia e-mail Ali, ale tylko w zamówieniu, które ma otwarte. Baza ma teraz dwa adresy Ali i nie wie, który jest prawdziwy.\n2. **Usuwanie.** Olek rezygnuje z jedynego zakupu. Razem z wierszem znika Olek i jego e-mail, a także wiadomość, że sklep sprzedaje czapki.\n3. **Dodawanie.** Nowy produkt „rękawiczki” nie ma jeszcze kupującego. Numer zamówienia jest wymagany, więc baza odmawia.\n\nŻadna z tych czynności nie jest dziwna. To układ tabeli sprawia, że zwykła praca psuje dane.', k: String.raw`import java.sql.*;

static List<String> pytaj(Statement s, String sql) throws SQLException {
    List<String> wynik = new ArrayList<>();
    try (ResultSet r = s.executeQuery(sql)) {
        while (r.next()) wynik.add(r.getString(1));
    }
    return wynik;
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:arkusz"); Statement s = c.createStatement()) {
    s.execute("""
            CREATE TABLE arkusz (nr INT NOT NULL, klient VARCHAR(20), email VARCHAR(30),
                                 produkt VARCHAR(20), cena INT, PRIMARY KEY (nr, produkt))""");
    s.execute("""
            INSERT INTO arkusz VALUES (1, 'Ala', 'ala@x.pl', 'szal', 40), (1, 'Ala', 'ala@x.pl', 'buty', 90),
                                      (2, 'Ala', 'ala@x.pl', 'szal', 40), (3, 'Olek', 'olek@x.pl', 'czapka', 25)""");
    s.executeUpdate("UPDATE arkusz SET email = 'nowy@x.pl' WHERE nr = 2");
    System.out.println("adresy Ali: " + pytaj(s, "SELECT DISTINCT email FROM arkusz WHERE klient = 'Ala' ORDER BY email"));

    s.executeUpdate("DELETE FROM arkusz WHERE nr = 3");
    System.out.println("klienci:    " + pytaj(s, "SELECT DISTINCT klient FROM arkusz"));
    System.out.println("produkty:   " + pytaj(s, "SELECT DISTINCT produkt FROM arkusz ORDER BY produkt"));

    try {
        s.executeUpdate("INSERT INTO arkusz (produkt, cena) VALUES ('rękawiczki', 30)");
    } catch (SQLException e) {
        System.out.println("nowy produkt: odmowa " + e.getSQLState());
    }
}
// adresy Ali: [ala@x.pl, nowy@x.pl]
// klienci:    [Ala]
// produkty:   [buty, szal]
// nowy produkt: odmowa 23502`,
    grafika: { plik: 't-od-czego-zalezy', svg: ['tabele', { title: 'Od czego zależy kolumna', alt: 'Tabela sześciu kolumn arkusza. E-mail i miasto zależą od klienta, więc idą do tabeli klienci. Nazwa i cena w sklepie zależą od produktu, więc do produktów. Sztuki i cena zakupu zależą od pary zamówienie i produkt, więc do pozycji.', note: 'Zapytaj: co wystarczy znać, żeby poznać tę wartość?', tables: [{ name: 'Rozkładamy arkusz', cols: ['kolumna', 'wystarczy znać', 'tabela'], rows: [['email', 'klienta', 'klienci'], ['miasto', 'klienta', 'klienci'], ['nazwa produktu', 'produkt', 'produkty'], ['cena w sklepie', 'produkt', 'produkty'], ['sztuk', 'zamówienie i produkt', 'pozycje'], ['cena zakupu', 'zamówienie i produkt', 'pozycje']], cell: { '0,2': 'net', '1,2': 'net', '2,2': 'host', '3,2': 'host', '4,2': 'ok', '5,2': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: arkusz rozłożony na tabele', t: 'Przenosimy stary arkusz do czterech tabel. Program sam sprawdza, czy wolno zacząć i czy nic nie zginęło.\n\n1. **Kontrola przed startem.** Klient z dwoma e-mailami oznacza sprzeczność. Program ją wypisuje i zatrzymuje się, a decyzję podejmuje człowiek.\n2. **Kluczem klienta jest e-mail**, a nie imię. W sklepie są dwie różne Ale.\n3. **Kolejność**: klienci i produkty, potem zamówienia, na końcu pozycje. Klucze obce nie pozwolą na inną.\n4. **`SELECT DISTINCT`** daje każdego raz, a `INSERT INTO … SELECT` kopiuje od razu w bazie, bez pętli w Javie.\n5. **Cena bieżąca** to najwyższa z zapisanych. To decyzja do potwierdzenia ze sklepem, więc zapisz ją w komentarzu. Cena zakupu przechodzi bez zmian.\n6. **Dwie sumy** na końcu muszą być równe.', k: String.raw`import java.sql.*;

static List<String> pytaj(Statement s, String sql) throws SQLException {
    List<String> wynik = new ArrayList<>();
    try (ResultSet r = s.executeQuery(sql)) {
        while (r.next()) wynik.add(r.getString(1));
    }
    return wynik;
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:przenosiny"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE arkusz (nr INT, klient VARCHAR(20), email VARCHAR(30), produkt VARCHAR(20), cena INT, sztuk INT)");
    s.execute("""
            INSERT INTO arkusz VALUES
                (1, 'Ala',  'ala@x.pl',  'szal', 40, 1), (1, 'Ala', 'ala@x.pl', 'buty', 90, 1),
                (2, 'Ala',  'ala2@x.pl', 'szal', 45, 2), (3, 'Olek', 'olek@x.pl', 'buty', 90, 1)""");

    String sprzeczne = "SELECT nr FROM arkusz GROUP BY nr HAVING COUNT(DISTINCT email) > 1";
    s.executeUpdate("UPDATE arkusz SET email = 'pomylka@x.pl' WHERE nr = 1 AND produkt = 'buty'");
    System.out.println("zamówienia z dwoma klientami: " + pytaj(s, sprzeczne));
    s.executeUpdate("UPDATE arkusz SET email = 'ala@x.pl' WHERE nr = 1");           // decyzja człowieka
    System.out.println("po poprawce: " + pytaj(s, sprzeczne));

    s.execute("CREATE TABLE klienci (id INT AUTO_INCREMENT PRIMARY KEY, imie VARCHAR(20), email VARCHAR(30) UNIQUE)");
    s.execute("CREATE TABLE produkty (id INT AUTO_INCREMENT PRIMARY KEY, nazwa VARCHAR(20) UNIQUE, cena INT)");
    s.execute("CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient_id INT NOT NULL REFERENCES klienci (id))");
    s.execute("""
            CREATE TABLE pozycje (nr INT REFERENCES zamowienia (nr), produkt_id INT REFERENCES produkty (id),
                                  sztuk INT, cena_zakupu INT, PRIMARY KEY (nr, produkt_id))""");
    int k = s.executeUpdate("INSERT INTO klienci (imie, email) SELECT DISTINCT klient, email FROM arkusz");
    int p = s.executeUpdate("INSERT INTO produkty (nazwa, cena) SELECT produkt, MAX(cena) FROM arkusz GROUP BY produkt");
    int z = s.executeUpdate("""
            INSERT INTO zamowienia SELECT DISTINCT a.nr, k.id FROM arkusz a JOIN klienci k ON k.email = a.email""");
    int x = s.executeUpdate("""
            INSERT INTO pozycje SELECT a.nr, p.id, a.sztuk, a.cena
            FROM arkusz a JOIN produkty p ON p.nazwa = a.produkt""");
    System.out.println("klienci " + k + ", produkty " + p + ", zamówienia " + z + ", pozycje " + x);
    System.out.println("suma w arkuszu: " + pytaj(s, "SELECT SUM(sztuk * cena) FROM arkusz")
            + ", w tabelach: " + pytaj(s, "SELECT SUM(sztuk * cena_zakupu) FROM pozycje"));

    System.out.println("nowy e-mail, zmienione wiersze: "
            + s.executeUpdate("UPDATE klienci SET email = 'nowa@x.pl' WHERE email = 'ala@x.pl'"));
}
// zamówienia z dwoma klientami: [1]
// po poprawce: []
// klienci 3, produkty 2, zamówienia 3, pozycje 4
// suma w arkuszu: [310], w tabelach: [310]
// nowy e-mail, zmienione wiersze: 1` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Ta sama osoba ma dwa adresy na dwóch ekranach.** Fakt zapisano w kilku miejscach.\n- **Skasowano zamówienie, zniknął produkt.** Kilka rzeczy w jednym wierszu.\n- **Wpisujesz „-” albo sztuczne zamówienie, żeby dodać produkt.** Brakuje osobnej tabeli.\n- **Po przenosinach suma jest większa.** Złączenie po imieniu połączyło dwie różne osoby.\n- **Po przenosinach suma jest mniejsza.** Wiersze bez pary odpadły w `JOIN`.\n- **Stara faktura ma dzisiejszą cenę.** Usunięto cenę zakupu, bo „się powtarzała”.\n- **Do prostej listy potrzeba siedmiu złączeń.** Podział poszedł za daleko.' },
];
