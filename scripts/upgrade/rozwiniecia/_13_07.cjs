// 13/07 Commons IO: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Usuń katalog, w którym coś jest. W samej Javie to kilkanaście linii i rekurencja. W Commons IO **jedna linia**.\n\nPo tej lekcji będziesz umieć:\n\n- kopiować, usuwać i przeszukiwać całe katalogi,\n- czytać wielkie pliki bez zapełniania pamięci,\n- zapisywać tak, żeby błąd nie zniknął po cichu,\n- przyjąć plik od użytkownika i nie dać mu wyjść poza katalog.' },
    2: { t: 'Zbiór gotowych metod statycznych do plików:\n\n- `FileUtils`: pliki i całe katalogi,\n- `IOUtils`: strumienie,\n- `FilenameUtils`: nazwy i rozszerzenia,\n- `PathUtils`: to samo co `FileUtils`, ale dla `Path`.\n\nTo dodatek do `java.nio.file`, a nie jego zamiennik. Pod spodem działają te same mechanizmy Javy. Biblioteka powstała, gdy Java nie miała jeszcze klasy `Files`, dlatego większość metod przyjmuje stary typ `File`. Zamiana jest prosta: `path.toFile()`.' },
    3: { t: 'Możesz sam nosić pudła: pokój po pokoju, szafka po szafce. Możesz też powiedzieć ekipie: „**przenieście całe mieszkanie**”. To właśnie `copyDirectory`.\n\nEkipa jest jednak dosłowna. Powiesz „wyrzućcie wszystko spod tego adresu”, a pomylisz adres? Wyrzuci. `deleteDirectory` też nie zapyta, czy na pewno.' },
    4: { t: 'Do pojedynczych plików wystarczy `Files`: `readString`, `writeString`, `copy`, `move`. Commons przydaje się przy katalogach, filtrach i strumieniach, które trzeba w całości przepisać.' },
    5: { t: 'Zawsze podawaj kodowanie, najlepiej `UTF_8`. Bez niego zapis i odczyt mogą użyć różnych i polskie litery się zepsują.\n\n`writeStringToFile` samo tworzy brakujące katalogi. `Files.writeString` rzuciłoby wtedy `NoSuchFileException`:' },
    6: { t: '`FilenameUtils` patrzy tylko na **napis**. Plik nie musi istnieć, a oba rodzaje ukośników są rozumiane w każdym systemie.\n\n`IOUtils.copy` przenosi dane małymi porcjami, więc plik 5 GB nie zajmie pamięci. Strumieni **nie zamyka**: otwórz je w `try (...)`. Strumień da się przeczytać tylko raz, a drugi odczyt da pusty wynik:' },
    7: { t: '1. Sprawdza, czy katalog źródłowy istnieje. Jeśli nie, rzuca `FileNotFoundException`.\n2. Tworzy katalog docelowy.\n3. Kopiuje pliki razem z datą modyfikacji.\n4. Wchodzi do podkatalogów i powtarza to samo.\n\nJeśli cel już istnieje, katalogi się **scalą**: pliki o tej samej nazwie zostaną nadpisane, a stare inne pliki zostaną. To nie jest więc dokładna kopia. Potrzebujesz dokładnej? Skopiuj do nowego katalogu obok, a potem podmień.' },
    8: { t: '`readFileToString` i `readLines` wczytują **cały** plik do pamięci. Na małym pliku testowym działa to dobrze, a log na 10 GB zatrzyma program przez `OutOfMemoryError`.\n\nCzytaj po jednej linii, zawsze w `try (...)`. Obie wersje trzymają plik otwarty, a w Windows otwartego pliku nie da się usunąć:' },
    9: { t: '- **Kopie zapasowe** i sprzątanie katalogów. Kopii, której nikt nie odtworzył na próbę, nie ufaj.\n- **Import plików od klientów.** Nadawca niech zapisuje jako `.tmp` i zmieni nazwę na końcu, bo inaczej wczytasz połowę pliku. Plik z błędem przenieś do osobnego katalogu, a nie usuwaj.\n- **Zapis ustawień.** Zapisz obok i podmień przez `Files.move`. Brak prądu w trakcie nie zostawi wtedy połowy pliku.\n- **Testy**, które tworzą pliki. W JUnit wystarczy jednak `@TempDir`.' },
    10: { t: '- **`closeQuietly` połyka błąd zamknięcia.** Przy zapisie możesz stracić dane i nie wiedzieć.\n- **`deleteDirectory` nie pyta i nie używa kosza.** Sklejasz ścieżkę z nazwy, a ta jest pusta? Usuniesz katalog nadrzędny.\n- **`listFiles` z „txt” nie znajdzie `RAPORT.TXT`**, a dla katalogu, którego nie ma, zwróci pustą listę. Literówka wygląda jak „brak plików”.\n- **`copyFile` nadpisuje cel bez pytania**, `moveFile` rzuca wyjątek.\n- **Zły znak w pliku.** `Files.readString` rzuci `MalformedInputException`, a Commons IO po cichu wstawi znak zastępczy �.' },
    11: { t: 'Zapis przez bufor odkłada dane w pamięci, a na dysk trafiają dopiero przy zamykaniu. Dysk się wtedy zapełnił, a program mówi „zapisano”:' },
    12: { t: 'Zamyka samo i **pokazuje** błąd zamknięcia. Gdy zawiedzie i zapis, i zamykanie, dostaniesz ten pierwszy, a drugi będzie w `getSuppressed()`:' },
    13: { t: '- **Jeden plik**: `Files` z samej Javy.\n- **Całe katalogi i filtry**: Commons IO.\n- **Nazwy plików od użytkownika**: sprawdź, czy ścieżka **zostaje** w twoim katalogu. Napis `../../hasla.txt` potrafi z niego wyjść.\n\nObrona krok po kroku: `Path target = uploads.resolve(name).normalize();`, a potem warunek `target.startsWith(uploads)`. Porównuj obiekty `Path`, a nie napisy, bo `"/upload2"` też zaczyna się od `"/upload"`. Najprościej w ogóle nie używać cudzej nazwy: zapisz plik pod własną, np. z UUID, a oryginalną trzymaj w bazie.' },
    14: { t: '- `FileUtils`: `copyDirectory`, `deleteDirectory`, `cleanDirectory` (usuń zawartość), `listFiles`, `sizeOfDirectory`, `contentEquals`.\n- `IOUtils`: `toString`, `copy`, `toByteArray`, `resourceToString`.\n- `FilenameUtils`: `getExtension`, `getBaseName`, `getName`.\n- `BoundedInputStream`: czytaj najwyżej tyle bajtów.\n- `BOMInputStream`: pomiń niewidoczny znak z początku pliku.\n- `ReversedLinesFileReader`: czytaj plik od końca.\n- `TeeOutputStream`: pisz w dwa miejsca naraz.\n- W samej Javie: `Files.createDirectories`, `Files.lines`, `WatchService`.' },
    15: { t: '- `Files` do pojedynczych plików, Commons IO do katalogów i filtrów.\n- Zawsze podawaj kodowanie i zamykaj przez `try (...)`, nie przez `closeQuietly`.\n- Wielkie pliki czytaj linia po linii.\n- Usuwanie i nadpisywanie są ostateczne, więc najpierw sprawdź ścieżkę, zwłaszcza tę od użytkownika.' },
  },
  o: {
    1: { A: 'Do łączenia z bazą danych', C: 'Do wysyłania maili', D: 'Do mierzenia czasu działania' },
    3: { C: 'Przeniesie go do kosza', D: 'Usunie tylko pliki w środku' },
    8: { B: 'Zapisze plik w bieżącym katalogu' },
    9: { A: 'Zapis jest wtedy szybszy', C: 'Bez tego kod się nie skompiluje', D: 'Plik zajmie mniej miejsca' },
    12: { A: 'Czytać dwa razy szybciej', B: 'Zamknąć go i czytać dalej' },
    14: { A: 'Wywołać copyDirectory dwa razy', B: 'Podać kodowanie UTF-8' },
    19: { B: 'Podać rozszerzenie z kropką' },
    22: { A: 'Zmieni znaki końca linii', B: 'Zablokuje plik innym' },
    24: { A: 'Nic, zamknie się sam' },
    26: { A: 'Bo close sprawdza uprawnienia', B: 'Bo tak działa tylko Windows' },
    30: { A: 'Nic się nie stanie', B: 'Wyjątek: pusta nazwa' },
    33: { A: 'Żeby odczyt był szybszy', C: 'Żeby zachować kodowanie', D: 'Wymaga tego HTTP' },
    34: { A: 'Zbyt długą nazwą', B: 'Złym kodowaniem' },
    35: { B: 'Sprawdzić samo rozszerzenie', C: 'Użyć FilenameUtils.concat', D: 'Zamienić nazwę na małe litery' },
    39: { C: 'Brakuje ostatniej linii', D: 'Odczyt rzuca wyjątek' },
    42: { A: 'Szyfruje dane', B: 'Ściska dane jak ZIP' },
    46: { A: 'Nic, tak się dopisuje', B: 'Linie zapiszą się od końca' },
    47: { B: 'Tak, jest bezpieczniejsze', C: 'Tak, Java tego nie umie', D: 'Tak, dla szybkości' },
    48: { A: 'Wczytywało plik dwa razy', B: 'Nie zamykało programu' },
    51: { B: 'Szyfruje bajty', C: 'Pobiera dane z sieci', D: 'Zapisuje dane na dysk' },
    52: { A: 'Usuwać je ręcznie co jakiś czas', B: 'Zostawić, są małe' },
    54: { A: 'Java nie zna znaku \\', B: 'Są wolniejsze' },
    56: { A: 'Niczym, to dwie nazwy' },
    57: { A: 'Wyłączyć buforowanie', C: 'Zamykać przez closeQuietly', D: 'Zapisać ten sam plik dwa razy' },
    59: { B: 'Nic, system to rozdziela', C: 'Drugi program poczeka', D: 'Powstaną dwa pliki' },
    60: { A: 'Czy nazwa ma polskie litery', B: 'Datę modyfikacji pliku' },
    64: { A: 'Na nic, to typowa operacja', B: 'Na wielkość liter w nazwie' },
    65: { A: 'Utworzy pusty cel', C: 'Nic nie zrobi', D: 'Zwróci false' },
    66: { A: 'Bo skrypt nie zgłosił błędu', B: 'Bo plik ma dzisiejszą datę' },
    69: { A: 'Z głównego katalogu dysku', C: 'Z katalogu domowego', D: 'Z katalogu tymczasowego' },
    70: { A: 'Serwer ma inną Javę', B: 'Brakuje uprawnień roota' },
    71: { B: 'Poprawny tekst, Java zgadnie', C: 'Plik zmieni kodowanie', D: 'Pusty napis' },
    73: { A: 'Zgadywać po nazwie pliku', C: 'Usunąć polskie litery', D: 'Wczytywać oba warianty naraz' },
    74: { A: 'Files.lines', B: 'FileVisitor' },
    75: { B: 'Plik ma złe kodowanie', C: 'Brakuje znaku BOM', D: 'Czytnik ma za mały bufor' },
    76: { A: 'Usunąć, bo jest zły', B: 'Zostawić i próbować bez końca' },
    77: { A: 'Zacząć zawsze od nowa', C: 'Usunąć wcześniej całą tabelę', D: 'Wczytywać wolniej' },
    78: { A: 'Zmniejsza plik', B: 'Szyfruje jego zawartość' },
    79: { B: 'Comparator.comparing(File::getName)', C: 'Comparator.naturalOrder()', D: 'Comparator.comparing(File::lastModified)' },
    80: { A: 'Nic, są alfabetycznie', B: 'Sortowanie jest za wolne' },
    81: { A: 'Files.createFile', C: 'Files.createDirectory' },
    82: { A: 'Tak, od razu', B: 'Tak, pusty' },
    83: { B: 'File', C: 'Żadna, obie są przestarzałe', D: 'File w Windows, Path w Linuksie' },
    85: { A: 'Do jednego napisu', C: 'Do listy linii', D: 'Zwiększę pamięć do 12 GB' },
    86: { A: 'Działa szybciej', B: 'Obsługuje wyjątki za mnie' },
    87: { B: 'Podmiana pliku po zapisie', C: 'Podsłuchanie przesyłanego pliku', D: 'Szukanie najkrótszej ścieżki' },
    88: { A: 'Zawsze Commons, ma więcej metod', B: 'Nigdy Commons, NIO umie to samo' },
    89: { A: 'W porządku, zamyka plik', C: 'Wywołaj je dwa razy', D: 'Usuń zamykanie' },
    90: { A: 'W porządku, zapis jest krótki', B: 'Użyj readLines' },
    91: { B: 'W porządku, logi są małe', C: 'Zamknij go przez closeQuietly', D: 'Zmień kodowanie' },
    92: { A: 'O kolejność plików', B: 'O kodowanie plików' },
    93: { A: 'Dokupić większy dysk', C: 'Skrócić nazwy plików', D: 'Zapisywać je w pamięci' },
    94: { A: 'Plik był pusty', B: 'Plik usunięto' },
    95: { B: 'Nic, sprawdzenie wystarcza', C: 'exists utworzy pusty plik', D: 'Zapis się opóźni' },
    96: { A: 'Nic się nie stanie', B: 'Zwróci false' },
    100: { A: 'Zawsze wczytuj cały plik', B: 'Commons IO zastępuje java.nio' },
  },
  w: {
    1: 'IO to skrót od input/output, czyli wejście i wyjście. Biblioteka skraca pracę z plikami, katalogami i strumieniami. Do poczty czy bazy danych służą zupełnie inne biblioteki, choć część z nich też wydaje Apache.',
    2: 'FileUtils pracuje na plikach i całych katalogach, a deleteDirectory wchodzi do podkatalogów i usuwa wszystko. IOUtils zajmuje się strumieniami, a FilenameUtils samymi napisami, więc na dysku nic nie zmieni.',
    3: 'Dostaniesz DirectoryNotEmptyException. Sama Java usuwa tylko puste katalogi, żebyś przez pomyłkę nie stracił zawartości. Ręcznie trzeba najpierw usunąć pliki od najgłębszych, a Commons robi to jedną metodą.',
    4: 'Metoda szuka ostatniej kropki i oddaje to, co po niej, czyli gz. O podwójnych rozszerzeniach nie wie. Archiwum .tar.gz rozpoznasz przez name.endsWith(".tar.gz").',
    5: 'Znika katalog „dom/” i rozszerzenie „.jpg”, zostaje kot. Nazwę razem z rozszerzeniem daje getName. Metoda pracuje na napisie, więc nie sprawdza, czy plik naprawdę leży na dysku.',
    6: 'Nie ma kropki, więc nie ma rozszerzenia, a metoda mówi to pustym napisem, nie null. Możesz od razu porównać wynik przez equals. Dla samego null jako nazwy zwróci jednak null.',
    7: 'Metody tylko tną napis i nie dotykają dysku. Dzięki temu nadają się do nazw z formularza, z archiwum albo z cudzego serwera. To znaczy też, że niczego nie potwierdzają: plik może nie istnieć.',
    8: 'Metoda zakłada katalogi po drodze i dopiero zapisuje plik. Files.writeString rzuciłoby NoSuchFileException. Wygoda ma cenę: literówka w ścieżce utworzy po cichu nowy katalog, zamiast zgłosić błąd.',
    9: 'Plik to bajty, a kodowanie mówi, które bajty są literą „ż”. Gdy zapis i odczyt użyją różnych, zobaczysz np. „Å¼”. Podanie UTF_8 w obu miejscach sprawia, że wynik nie zależy od komputera.',
    10: 'W UTF-8 litery spoza alfabetu angielskiego zajmują tu po dwa bajty: ż, ó, ł to 6, a „w” jeden, razem 7. Dlatego długość napisu i rozmiar pliku to różne liczby, a limit w bajtach bywa mniejszy, niż się wydaje.',
    11: 'Pierwszy odczyt doszedł do końca danych i tam został, więc drugi nie ma już czego czytać. Nie ma też wyjątku: dostajesz pusty napis. Ten błąd widać np. przy logowaniu treści żądania przed jej właściwym odczytem.',
    12: 'Zapamiętaj dane po pierwszym odczycie i korzystaj z kopii. Zamkniętego strumienia nie da się czytać dalej. Przy dużych danych pamięć się nie nada, więc zapisz je do pliku tymczasowego i otwórz go dwa razy.',
    13: 'Katalogi się scalają: brakujące pliki dochodzą, takie same nazwy są nadpisywane, a obce zostają. Dlatego w „kopii” mogą leżeć pliki usunięte z oryginału pół roku temu. Wyjątku nie będzie, więc sam sprawdź cel.',
    14: 'Pusty cel sprawi, że zostanie w nim tylko to, co jest w źródle. Bezpieczniej skopiować do nowego katalogu obok, a stary usunąć na końcu. Gdyby kopiowanie padło w połowie, nadal masz poprzednią kopię.',
    15: 'copyFile nadpisuje istniejący plik i nic o tym nie mówi, więc „stare” przepada. Nie dopisuje też na końcu. Jeśli to groźne, sprawdź cel wcześniej albo użyj Files.copy, które domyślnie odmówi.',
    16: 'moveFile chroni cel i rzuca FileExistsException. To odwrotnie niż copyFile, więc nie licz na jedną zasadę w całej bibliotece. Nazwę z numerem, b(1).txt, tworzą przeglądarki, a nie Java.',
    17: 'Java zakłada, że nadpisanie to możliwa pomyłka, i rzuca FileAlreadyExistsException. Zgodę dajesz wprost: StandardCopyOption.REPLACE_EXISTING. Commons w copyFile takiego zabezpieczenia nie ma.',
    18: 'Porównywane są napisy „txt” i „TXT”, a te są różne. W Windows łatwo o tym zapomnieć, bo sam system wielkości liter nie rozróżnia. Pliki z aparatów i starych programów często mają wielkie rozszerzenia.',
    19: 'Filtr z IOCase.INSENSITIVE porównuje bez względu na wielkość liter. Możesz też podać oba rozszerzenia, ale Txt nadal się wymknie. Trzeci argument dotyczy podkatalogów, a rozszerzenia podaje się bez kropki.',
    20: 'Dostajesz pustą listę, taką samą jak dla pustego katalogu. Program napisze „brak plików do importu”, choć ścieżka ma literówkę. Sprawdź najpierw dir.isDirectory() i zgłoś osobny błąd.',
    21: 'true każe wejść do wszystkich podkatalogów. Przy dużym drzewie może to potrwać i zająć pamięć, bo cała lista powstaje od razu. Wtedy lepsze jest Files.walk, które podaje pliki po kolei.',
    22: 'Powstaje napis z całą zawartością, a program ma zwykle kilkaset megabajtów pamięci, więc skończy się OutOfMemoryError. Do tego napis w Javie ma limit około 2 miliardów znaków. Czytaj linia po linii.',
    23: 'Files.lines też czyta po trochu, a daje strumień z filter i map. try (...) jest konieczne, bo strumień trzyma otwarty plik. Files.readString wczytałoby całość, a Files.size podaje tylko rozmiar.',
    24: 'Strumień z pliku sam się nie zamyka, nawet po collect. W Windows nie usuniesz potem takiego pliku, a na serwerze po tysiącach odczytów zobaczysz „Too many open files”. Kompilator o tym nie powie.',
    25: 'quietly znaczy „po cichu”: wyjątek jest łapany i znika. Przy odczycie to zwykle bez znaczenia. Przy zapisie groźne, bo właśnie zamknięcie wypycha ostatnie dane na dysk.',
    26: 'Bufor zbiera małe porcje, żeby nie pisać na dysk co znak. close wysyła resztę i dopiero wtedy widać, że brakuje miejsca. Udane write nie znaczy więc jeszcze, że dane leżą na dysku.',
    27: 'Pierwszy błąd jest zwykle przyczyną, a drugi skutkiem, więc try (...) rzuca „zapis”, a „zamknięcie” dołącza jako suppressed. W ręcznym finally byłoby odwrotnie: drugi wyjątek zasłoniłby pierwszy.',
    28: 'Metoda nigdy nie rzuca wyjątku: false znaczy „nic nie usunięto” i nie wyjaśnia dlaczego. Pliku mogło nie być albo jest zablokowany. Gdy to ważne, użyj Files.delete, które poda przyczynę.',
    29: 'Kosz to funkcja pulpitu systemu, a programy usuwają pliki od razu. Zanim uruchomisz taki kod, wypisz pełną ścieżkę przez getAbsolutePath() i sprawdź ją. Odzyskać dane można potem tylko z kopii zapasowej.',
    30: 'Pusty napis niczego nie dodaje, więc ścieżka to samo base i znika wszystko, co w nim było. Takie wypadki naprawdę się zdarzają. Sprawdź, że nazwa ma treść i że wynik leży w środku base, a nie jest nim.',
    31: 'Metoda dzieli przez 1024 i odrzuca resztę, więc 1536 to 1 KB, a prawie 2 GB pokaże jako 1 GB. Dobre do podglądu, złe do rachunków i limitów. Dokładną liczbę bajtów daje file.length().',
    32: 'Strumień oddaje trzy bajty, a potem mówi „koniec danych”, choć w źródle jest więcej. Wyjątku nie ma, więc musisz sam sprawdzić, czy limit został osiągnięty. Inaczej ucięty plik uznasz za cały.',
    33: 'Ktoś może wysłać gigabajty albo małe archiwum, które po rozpakowaniu urośnie tysiąc razy. Nagłówka Content-Length nie wolno wierzyć, bo wpisuje go nadawca. Licz bajty podczas czytania i przerwij po limicie.',
    34: 'Dwie kropki znaczą „katalog wyżej”, więc plik może trafić tam, gdzie leżą ustawienia lub kod aplikacji. To path traversal. Przy odczycie ten sam sposób pozwala pobrać cudze pliki.',
    35: 'normalize usuwa fragmenty z „..”, a startsWith sprawdza, czy wynik nadal leży w twoim katalogu. concat tylko upraszcza ścieżkę i pozwala z niego wyjść. Jeszcze prościej zapisać plik pod własną, losową nazwą.',
    36: 'concat skleja i upraszcza: „..” cofa z /up i zostaje /etc/x. Metoda liczy poprawnie, ale nie pilnuje, żebyś nie wyszedł z katalogu. Podanie pełnej ścieżki jako drugiego argumentu całkiem pominie /up.',
    37: 'Metoda porównuje dokładnie, więc „TXT” i „txt” się różnią. Zamień rozszerzenie na małe litery: getExtension(name).toLowerCase(Locale.ROOT). Locale.ROOT chroni przed różnicami w innych językach, np. tureckim.',
    38: 'Rozszerzenie to część nazwy i każdy może je zmienić. Program przebrany za kot.jpg przejdzie taki test. Sprawdź pierwsze bajty pliku (JPEG zaczyna się od FF D8) i nigdy nie uruchamiaj przysłanych plików.',
    39: 'BOM to niewidoczny znak na samym początku, więc nagłówek to w rzeczywistości „\\uFEFFid”. Na ekranie wygląda dobrze, a equals daje false. Dodają go m.in. Excel i starszy Notatnik. Usuwa go BOMInputStream.',
    40: 'BOM po odczytaniu staje się jednym znakiem U+FEFF, a po nim są „i” oraz „d”: razem 3. W pliku zajmuje trzy bajty, stąd łatwa pomyłka z 5. Dziwna długość napisu to dobry sposób, by go wykryć.',
    41: 'Klasa skacze na koniec pliku i czyta wstecz, więc nie przechodzi przez wszystkie gigabajty. readLines wczytałoby całość. Linie dostajesz od ostatniej, więc przed pokazaniem odwróć kolejność.',
    42: 'Nazwa pochodzi od litery T, czyli trójnika w rurach: jeden strumień wchodzi, dwa wychodzą. Pozwala np. zapisać plik i jednocześnie policzyć jego sumę kontrolną, bez czytania danych drugi raz.',
    43: 'Porównywane są bajty, a nie nazwy ani daty. Pułapka: gdy żadnego z plików nie ma, metoda też zwraca true. Test z literówką w obu ścieżkach będzie więc zielony. Najpierw sprawdź, czy pliki istnieją.',
    44: 'Windows kończy linię dwoma znakami (\\r\\n), a Linux jednym, więc bajty są różne. Użyj contentEqualsIgnoreEOL. Podobny kłopot sprawia Git, który potrafi zmieniać końce linii przy pobieraniu.',
    45: 'Czwarty argument append = true każe dopisać na końcu, więc zostaje „a” i dochodzi „b”. Bez niego plik zawierałby samo „b”. Samo true niewiele mówi czytelnikowi, dlatego warto dać mu nazwaną zmienną.',
    46: 'Każde wywołanie otwiera plik, dopisuje kilka bajtów i go zamyka, a to otwieranie jest najdroższe. Wynik jest poprawny, tylko bardzo powolny. Otwórz raz: Files.newBufferedWriter z APPEND w try (...).',
    47: 'Files.copy jest w Javie i robi dokładnie to. Biblioteka opłaca się przy całych katalogach, filtrach i strumieniach. Każda zależność to aktualizacje i sprawdzanie luk, więc nie bierz jej dla jednej linii.',
    48: 'Bez podanego kodowania używane było domyślne systemu: w polskim Windows Windows-1250, na serwerze UTF-8. Ten sam program psuł litery tylko na jednej z maszyn. Od Javy 18 domyślne jest wszędzie UTF-8.',
    49: 'Metoda nie wie, czy nie chcesz pisać dalej, więc zamykanie zostawia tobie. Otwórz oba strumienie w jednym try (...), a zamkną się same, także po wyjątku. Niezamknięty zapis może zgubić końcówkę z bufora.',
    50: 'Dane płyną przez bufor o stałej wielkości: porcja z wejścia, porcja na wyjście. Pamięć nie rośnie z rozmiarem pliku. toByteArray wczytałoby całość, a tablica i tak nie pomieści więcej niż około 2 GB.',
    51: 'Metody przyjmują InputStream i nie obchodzi ich, skąd są dane. W teście podajesz więc tablicę bajtów zamiast pliku. Test jest szybki, niczego nie zostawia na dysku i działa na każdym komputerze.',
    52: 'JUnit tworzy osobny katalog i usuwa go po teście, nawet gdy test padnie. Testy nie przeszkadzają sobie nawzajem. Pozostaw plik otwarty, a w Windows usuwanie się nie uda, co od razu zdradzi brak try (...).',
    53: 'Metoda szuka ostatniego ukośnika dowolnego rodzaju. Path w Linuksie uznałby całe C:\\dom\\kot.jpg za jedną nazwę. To ważne, bo niektóre starsze przeglądarki przysyłały pełną ścieżkę z Windows.',
    54: 'W Linuksie \\ to zwykły znak, więc zamiast pliku w katalogu powstanie jeden plik o nazwie „dom\\kot.jpg”. Błędu nie będzie. Path.of("dom", "kot.jpg") wstawi właściwy znak, a zwykłe / działa w obu systemach.',
    55: 'Wynik to suma rozmiarów wszystkich plików, także w podkatalogach, jako long. Przy dużym drzewie liczenie trwa, bo trzeba odwiedzić każdy plik. Do ładnego tekstu służy byteCountToDisplaySize.',
    56: 'Zostaje pusty katalog z tymi samymi uprawnieniami, więc program może dalej do niego pisać. Po deleteDirectory trzeba by go utworzyć na nowo. Wieku plików żadna z tych metod nie sprawdza.',
    57: 'Nowa treść powstaje w osobnym pliku, a stary jest nietknięty do chwili podmiany. Awaria zostawi więc albo starą, albo nową wersję, nigdy połowę. Pisanie wprost do ustawień najpierw czyści plik i dopiero go wypełnia.',
    58: 'Zmiana nazwy na tym samym dysku nie kopiuje danych, więc trwa chwilę. ATOMIC_MOVE dodaje pewność, że nikt nie zobaczy stanu pośredniego. copyFile przepisuje bajty i można je przerwać w połowie.',
    59: 'Zapisy mogą się przeplatać w środku linii albo jeden program nadpisze to, co drugi właśnie dodał. System sam ich nie ustawi w kolejkę. Osobne pliki lub baza danych rozwiązują to bez blokad.',
    60: '„Inny proces” to często twój własny program: strumień bez try (...) nadal trzyma plik. Linux pozwala usuwać otwarte pliki, więc błąd wychodzi dopiero w Windows. Sprawdź też Files.lines i Files.list.',
    61: 'Znak końca linii zamyka linię, a nie zaczyna nowej, więc są dwie: a i b. Pomyłka na 3 bierze się z edytorów, które pokazują jeszcze pusty wiersz na końcu. Tak samo liczy Files.readAllLines.',
    62: 'Dla metody liczy się tylko ostatnia kropka, a wszystko po niej to rozszerzenie. To, że kropka na początku oznacza w Linuksie plik ukryty, jej nie obchodzi. getBaseName da tu pusty napis.',
    63: 'getBaseName usuwa ostatnie rozszerzenie, czyli .gz, więc zostaje dane.tar i do tego dopisujesz „-kopia”. Przy okazji przepada .gz, więc plik traci rozszerzenie. Dopisz je na końcu przez getExtension.',
    64: 'Commons IO najpierw spisuje, co ma skopiować, więc nie wpadnie w nieskończoność. Każde uruchomienie dołoży jednak kopię kopii i katalog będzie rósł. Trzymaj kopie zapasowe poza kopiowanym katalogiem.',
    65: 'Komunikat brzmi „Directory … does not exist”, więc od razu znasz przyczynę. Cicha kopia zapasowa niczego byłaby gorsza: przez miesiące myślałbyś, że dane są bezpieczne. listFiles w tej samej sytuacji milczy.',
    66: 'Skrypt bez błędu mógł skopiować pusty katalog albo pominąć połowę danych. Dopiero odtworzenie pokazuje, że da się z kopii ruszyć i ile to trwa. Rób to regularnie, np. raz na kwartał, i zapisuj wynik.',
    67: 'Kopia dostaje datę oryginału, a nie chwili kopiowania. Programy, które szukają „nowych plików” po dacie, mogą ją przez to pominąć. Wersja z preserveFileDate = false daje datę bieżącą. Files.copy domyślnie daty nie zachowuje.',
    68: 'Najpierw porównuje rozmiary, co nic nie kosztuje, a potem czyta porcjami i kończy na pierwszej różnicy. Wczytanie dwóch plików po 2 GB zajęłoby całą pamięć. Taka sama nazwa niczego nie dowodzi.',
    69: 'Pliki z src/main/resources trafiają do środka pliku jar i czyta się je jako zasoby, a nie z dysku. Ukośnik na początku znaczy „od głównego katalogu zasobów”. Gdy pliku nie ma, zobaczysz „Resource not found”.',
    70: 'Katalog src istnieje tylko na twoim komputerze. Po zbudowaniu plik leży w środku jara i nie ma zwykłej ścieżki na dysku. Użyj getResourceAsStream, IOUtils.resourceToString albo ClassPathResource ze Springa.',
    71: 'Bajt oznaczający „ż” w Windows-1250 nie jest poprawnym UTF-8, więc Java przerywa odczyt. To uczciwe, bo nie da się zgadnąć litery. Commons IO w tym samym miejscu wstawi po cichu znak �.',
    72: 'Znak � w bazie to utracona litera: nie wiadomo już, czy było „ż”, czy „ó”. Wyjątek zatrzymuje import, zanim coś się zepsuje, a oryginalny plik nadal masz. Popraw kodowanie i wczytaj go jeszcze raz.',
    73: 'Te same bajty są często „poprawne” w kilku kodowaniach, więc program nie rozpozna ich na pewno. Umów się na UTF-8, sprawdzaj przy odczycie i odrzucaj plik z jasnym komunikatem, zamiast zgadywać.',
    74: 'WatchService dostaje od systemu wiadomość, że plik przybył, więc nie trzeba pytać co sekundę. Na dyskach sieciowych bywa zawodny i wtedy lepsze jest okresowe sprawdzanie, jak w FileAlterationMonitor.',
    75: 'Plik widać na liście od pierwszego bajtu, a nadawca pisze dalej. Umówcie się: zapis jako dane.csv.tmp, a zmiana nazwy na dane.csv dopiero na końcu. Import czyta wtedy tylko gotowe pliki.',
    76: 'Osobny katalog odblokowuje resztę plików i zostawia dowód do sprawdzenia. Usunięcie niszczy dane klienta, a próbowanie bez końca zatrzyma import na jednym pliku. Zapisz w logu także przyczynę.',
    77: 'Zapisz nazwę i sumę kontrolną pliku w tabeli z warunkiem UNIQUE, w tej samej transakcji co dane. Drugie wczytanie zostanie wtedy odrzucone przez bazę. Taki import można bezpiecznie powtarzać.',
    78: 'Suma to krótki odcisk zawartości: zmiana jednego bajtu daje inny wynik. Niczego nie szyfruje i nie da się z niej odtworzyć pliku. Do wykrywania celowej podmiany użyj SHA-256, bo CRC32 łatwo oszukać.',
    79: 'File::length podaje rozmiar w bajtach, więc sortowanie idzie od najmniejszego. Największe na początku da .reversed(). File::getName ułożyłoby alfabetycznie, tak samo jak naturalOrder, a lastModified po dacie.',
    80: 'Kolejność zależy od systemu plików: w Windows bywa alfabetyczna, a w Linuksie często nie. Test przejdzie więc u ciebie i padnie na serwerze. Posortuj wynik po nazwie, zanim zaczniesz na nim polegać.',
    81: 'createDirectories zakłada wszystkie brakujące katalogi po drodze i nie zgłasza błędu, gdy katalog już jest. createDirectory w liczbie pojedynczej wymaga istniejącego rodzica i rzuca wyjątek przy powtórce.',
    82: 'Obiekt File to tylko opakowany napis ze ścieżką. Plik powstaje dopiero przy zapisie lub createNewFile(). Dlatego new File("nie-ma.txt") nie rzuci wyjątku, a exists() odpowie false.',
    83: 'Path współpracuje z klasą Files, która rzuca wyjątki z przyczyną zamiast zwracać false, i lepiej obsługuje dowiązania. File nie jest przestarzałe, więc nadal je spotkasz. Zamiana to toFile() i toPath().',
    84: 'PathUtils powstało dla nowszego typu ścieżek, np. PathUtils.deleteDirectory(path) zwraca przy okazji liczbę usuniętych plików. FilenameUtils i StringUtils pracują na napisach, a IOUtils na strumieniach.',
    85: 'W pamięci jest wtedy jedna linia, a nie cały plik, więc rozmiar przestaje mieć znaczenie. Dodaj narzędzia: Files.lines w try (...) albo BufferedReader. Większa pamięć tylko odsuwa problem do następnego wzrostu.',
    86: 'Zamyka po sukcesie, po return i po wyjątku. Gdy zawiedzie też zamykanie, drugi błąd trafia do getSuppressed(), a pierwszy zostaje główny. Wyjątków nie obsługuje, bo catch nadal piszesz sam.',
    87: 'Podaj przykład: nazwa ../../etc/passwd w polu z plikiem. Potem obronę: normalize, startsWith na obiektach Path albo własna nazwa pliku. Dodaj, że dotyczy to też plików wewnątrz archiwum ZIP.',
    88: 'Odpowiedź z uzasadnieniem pokazuje, że nie dodajesz biblioteki bez powodu. NIO pokrywa pojedyncze pliki i ma jaśniejsze błędy, a Commons oszczędza pisania przy drzewach katalogów i filtrach.',
    89: 'Ostatnie dane trafiają na dysk przy zamykaniu, a closeQuietly ukryje błąd. Program powie „zapisano”, a faktury może nie być. Samo usunięcie zamykania byłoby jeszcze gorsze, bo bufor nigdy by się nie opróżnił.',
    90: 'getOriginalFilename() zawiera to, co wpisał nadawca, także ../. Do tego dwóch użytkowników z plikiem cv.pdf nadpisałoby się nawzajem. Własna nazwa, np. UUID, rozwiązuje oba kłopoty naraz.',
    91: 'readLines tworzy listę ze wszystkimi liniami. Na pliku testowym działa, a po roku log ma kilka gigabajtów i program pada. closeQuietly ani kodowanie nie zmniejszą zużycia pamięci. Użyj Files.lines w try (...).',
    92: 'Pusta lista znaczy „katalog jest pusty” albo „katalogu nie ma”, a komunikat jest ten sam. Po zmianie nazwy katalogu import może tygodniami nic nie robić. Sprawdź isDirectory() i zgłoś błąd.',
    93: 'finally wykona się także po wyjątku, więc plik nie zostanie po nieudanej pracy. Po nagłym wyłączeniu programu nie zadziała, dlatego dodaj zadanie, które usuwa stare pliki. Większy dysk tylko opóźni awarię.',
    94: 'Metoda zwraca samo true lub false, bez przyczyny: mogło nie być pliku, uprawnień albo ktoś trzyma go otwartego. Files.delete rzuci konkretny wyjątek, np. NoSuchFileException. Do tego false łatwo zignorować.',
    95: 'Między sprawdzeniem a zapisem mija chwila i inny program może w niej utworzyć plik, który potem nadpiszesz. CREATE_NEW robi sprawdzenie i utworzenie jednym ruchem, a gdy plik już jest, rzuca wyjątek.',
    96: 'force znaczy „usuń także niepusty katalog”, a nie „nie narzekaj”. Brak pliku to FileNotFoundException. Ciche zachowanie ma deleteQuietly, które zwraca false.',
    97: 'getExtension tnie napis po ostatniej kropce, więc plik może nawet nie istnieć. Pozostałe otwierają plik i mogą rzucić wyjątek. Dlatego też rozszerzenie nie mówi nic pewnego o zawartości.',
    98: 'FileUtils kopiuje, usuwa i przeszukuje całe katalogi. IOUtils pracuje na strumieniach, FilenameUtils na samych nazwach, a LineIterator czyta plik linia po linii.',
    99: 'copyFile zastępuje istniejący plik bez pytania. moveFile w tej sytuacji rzuci FileExistsException, deleteDirectory usuwa od razu i na stałe, a closeQuietly błąd właśnie ukrywa.',
    100: 'Każdy element chroni przed innym kłopotem: dobór narzędzia przed zbędną biblioteką, UTF-8 przed zepsutymi literami, a try (...) przed zgubionym błędem. Do tego sprawdzaj ścieżki, które przychodzą z zewnątrz.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: co zostało na dysku?', t: 'Pracujemy w katalogu tymczasowym. Po każdym kroku sprawdzamy, co naprawdę jest na dysku.\n\n1. **Kopiowanie do istniejącego katalogu.** Plik `a.txt` zostaje nadpisany, a dawny `stary.txt` nadal tam jest. To scalenie, a nie dokładna kopia.\n2. **Szukanie po rozszerzeniu.** `txt` nie znajduje `RAPORT.TXT`. Z filtrem bez względu na wielkość liter są oba.\n3. **Zły katalog.** `listFiles` zwraca pustą listę, jakby plików po prostu nie było.\n4. **Kopiowanie i przenoszenie na istniejący plik.** `copyFile` nadpisuje po cichu, `moveFile` rzuca wyjątek.\n5. **Strumień przeczytany dwa razy.** Za drugim razem jest pusty.\n6. **Nazwa od użytkownika.** `../../hasla.txt` po złożeniu i wyrównaniu ścieżki wychodzi poza katalog. Porównanie `startsWith` to wykrywa.', k: String.raw`import java.nio.charset.StandardCharsets;
import org.apache.commons.io.FileExistsException;
import org.apache.commons.io.FileUtils;
import org.apache.commons.io.FilenameUtils;
import org.apache.commons.io.IOCase;
import org.apache.commons.io.IOUtils;
import org.apache.commons.io.filefilter.SuffixFileFilter;
import org.apache.commons.io.filefilter.TrueFileFilter;

static List<String> names(File directory) {
    return FileUtils.listFiles(directory, null, true).stream().map(File::getName).sorted().toList();
}

File root = Files.createTempDirectory("lekcja").toFile();
try {
    File source = new File(root, "raporty"), target = new File(root, "kopia");
    FileUtils.writeStringToFile(new File(source, "a.txt"), "nowa", StandardCharsets.UTF_8);
    FileUtils.writeStringToFile(new File(source, "maj/RAPORT.TXT"), "maj", StandardCharsets.UTF_8);
    FileUtils.writeStringToFile(new File(target, "a.txt"), "stara", StandardCharsets.UTF_8);
    FileUtils.writeStringToFile(new File(target, "stary.txt"), "x", StandardCharsets.UTF_8);

    FileUtils.copyDirectory(source, target);
    System.out.println("1. " + names(target) + ", a.txt: " + FileUtils.readFileToString(new File(target, "a.txt"), StandardCharsets.UTF_8));

    int exact = FileUtils.listFiles(source, new String[] {"txt"}, true).size();
    int any = FileUtils.listFiles(source, new SuffixFileFilter(".txt", IOCase.INSENSITIVE), TrueFileFilter.INSTANCE).size();
    System.out.println("2. txt: " + exact + ", bez wielkosci liter: " + any);
    System.out.println("3. zly katalog: " + FileUtils.listFiles(new File(root, "rapotry"), null, true));

    File a = new File(source, "a.txt"), old = new File(target, "stary.txt");
    FileUtils.copyFile(a, old);
    System.out.println("4. copyFile: " + FileUtils.readFileToString(old, StandardCharsets.UTF_8));
    try {
        FileUtils.moveFile(a, old);
    } catch (FileExistsException e) {
        System.out.println("   moveFile: FileExistsException");
    }

    InputStream input = IOUtils.toInputStream("dane", StandardCharsets.UTF_8);
    System.out.println("5. [" + IOUtils.toString(input, StandardCharsets.UTF_8) + "] [" + IOUtils.toString(input, StandardCharsets.UTF_8) + "]");

    Path uploads = root.toPath().resolve("upload");
    for (String name : List.of("kot.jpg", "../../hasla.txt")) {
        Path path = uploads.resolve(name).normalize();
        System.out.println("6. " + name + ": w katalogu " + path.startsWith(uploads) + ", sama nazwa " + FilenameUtils.getName(name));
    }
} finally {
    FileUtils.deleteDirectory(root);
}
System.out.println("posprzatane: " + !root.exists());
// Wynik:
// 1. [RAPORT.TXT, a.txt, stary.txt], a.txt: nowa
// 2. txt: 1, bez wielkosci liter: 2
// 3. zly katalog: []
// 4. copyFile: nowa
//    moveFile: FileExistsException
// 5. [dane] []
// 6. kot.jpg: w katalogu true, sama nazwa kot.jpg
// 6. ../../hasla.txt: w katalogu false, sama nazwa hasla.txt
// posprzatane: true`,
    grafika: { plik: 'istnieje-juz', svg: ['tabele', { title: 'Plik lub katalog już istnieje. Co się stanie?', alt: 'Tabela pięciu operacji, gdy cel już istnieje: copyFile i copyDirectory nadpisują, moveFile, Files.copy i Files.move rzucają wyjątek.', note: 'W samej Javie zgodę na nadpisanie dajesz wprost: REPLACE_EXISTING.', tables: [{ name: 'Cel już istnieje', cols: ['operacja', 'co się stanie', 'na co uważać'], rows: [['FileUtils.copyFile', 'nadpisze', 'bez pytania'], ['FileUtils.copyDirectory', 'scali katalogi', 'stare pliki zostaną'], ['FileUtils.moveFile', 'wyjątek', 'nic nie zginie'], ['Files.copy', 'wyjątek', 'chyba że REPLACE_EXISTING'], ['Files.move', 'wyjątek', 'chyba że REPLACE_EXISTING']], cell: { '0,1': 'no', '1,1': 'host', '2,1': 'ok', '3,1': 'ok', '4,1': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: kopia zapasowa z kontrolą', t: 'Program kopiuje katalog z dokumentami, sprawdza kopię i zostawia tylko dwie ostatnie. Nazwa kopii zawiera datę podaną z zewnątrz, więc wynik jest zawsze taki sam.\n\n1. **Najpierw katalog z końcówką `.tmp`.** Gdy zabraknie miejsca w połowie, nikt nie weźmie niepełnej kopii za dobrą.\n2. **Filtr** pomija pliki tymczasowe. Katalogi muszą przejść przez filtr, inaczej nie wejdziemy do środka.\n3. **Kontrola.** Porównujemy każdy plik bajt po bajcie przez `contentEquals`.\n4. **Zmiana nazwy na końcu.** Dopiero teraz kopia jest „prawdziwa”.\n5. **Rotacja.** Nazwy z datą rok–miesiąc–dzień układają się same. Usuwamy najstarsze ponad limit, i to **po** udanej nowej kopii, a nie przed.\n6. **Odtworzenie.** Na końcu naprawdę przywracamy plik. Kopia, której nikt nie odtworzył, to tylko nadzieja.', k: String.raw`import java.nio.charset.StandardCharsets;
import org.apache.commons.io.FileUtils;
import org.apache.commons.io.FilenameUtils;

record Backup(File source, File store, int keep) {
    private static final FileFilter USEFUL = file -> file.isDirectory() || !FilenameUtils.isExtension(file.getName(), "tmp", "bak");

    File run(LocalDate day) throws IOException {
        File working = new File(store, day + ".tmp"), ready = new File(store, day.toString());
        if (working.exists()) FileUtils.deleteDirectory(working);               // resztka po przerwanej probie
        FileUtils.copyDirectory(source, working, USEFUL);
        check(working);
        FileUtils.moveDirectory(working, ready);
        rotate();
        return ready;
    }
    private void check(File copy) throws IOException {
        for (File file : FileUtils.listFiles(copy, null, true)) {
            Path relative = copy.toPath().relativize(file.toPath());
            if (!FileUtils.contentEquals(file, source.toPath().resolve(relative).toFile())) throw new IOException("zla kopia: " + relative);
        }
    }
    private void rotate() throws IOException {
        List<String> names = list();
        for (String old : names.subList(0, Math.max(0, names.size() - keep))) FileUtils.deleteDirectory(new File(store, old));
    }
    List<String> list() {
        String[] names = store.list();
        return names == null ? List.of() : Arrays.stream(names).filter(name -> !name.endsWith(".tmp")).sorted().toList();
    }
}

File root = Files.createTempDirectory("kopie").toFile();
try {
    File documents = new File(root, "dokumenty"), store = new File(root, "kopie");
    File letter = new File(documents, "listy/ola.txt");
    FileUtils.writeStringToFile(letter, "Zażółć gęślą jaźń", StandardCharsets.UTF_8);
    FileUtils.writeStringToFile(new File(documents, "notatki.txt"), "mleko", StandardCharsets.UTF_8);
    FileUtils.writeStringToFile(new File(documents, "robocze.tmp"), "smieci", StandardCharsets.UTF_8);

    Backup backup = new Backup(documents, store, 2);
    LocalDate monday = LocalDate.of(2027, 1, 4);
    for (int i = 0; i < 3; i++) backup.run(monday.plusDays(i));
    System.out.println("kopie: " + backup.list());

    File last = new File(store, backup.list().getLast());
    System.out.println("plikow: " + FileUtils.listFiles(last, null, true).size() + ", bajtow: " + FileUtils.sizeOfDirectory(last));

    FileUtils.writeStringToFile(letter, "zepsute", StandardCharsets.UTF_8);      // wypadek
    FileUtils.copyFile(new File(last, "listy/ola.txt"), letter);                 // odtworzenie
    System.out.println("odtworzone: " + FileUtils.readFileToString(letter, StandardCharsets.UTF_8));
} finally {
    FileUtils.deleteDirectory(root);
}
// Wynik:
// kopie: [2027-01-05, 2027-01-06]
// plikow: 2, bajtow: 31
// odtworzone: Zażółć gęślą jaźń` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **W pliku są znaczki zamiast polskich liter.** Zapis i odczyt użyły innego kodowania. Podaj `UTF_8` w obu miejscach.\n- **`OutOfMemoryError` przy dużym pliku.** `readFileToString` wczytuje całość. Czytaj po linii.\n- **W Windows nie da się usunąć pliku.** Coś trzyma go otwartego, zwykle `Files.lines` bez `try (...)`.\n- **Program mówi „zapisano”, a plik jest ucięty.** Błąd zamknięcia połknęło `closeQuietly`.\n- **Nie znaleziono plików, choć są.** Literówka w katalogu albo wielkie litery w rozszerzeniu.\n- **W kopii są pliki, których w źródle już nie ma.** `copyDirectory` scala. Kopiuj do nowego katalogu.\n- **Drugi odczyt strumienia jest pusty.** Strumień czyta się raz. Zapamiętaj wynik.\n- **`FileExistsException`.** `moveFile` nie nadpisuje. Zdecyduj, co zrobić ze starym plikiem.' },
];
