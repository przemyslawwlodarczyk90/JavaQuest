// 04/10 Files
const M = (klasy, main) => 'import java.io.*;\nimport java.nio.file.*;\nimport java.util.*;\nimport java.util.stream.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.${x};\n`).join('') + '\n';
const F = ['io.IOException', 'nio.file.*'];
const S = 'util.stream.Stream';
// zestaw importow potrzebny do deleteTree
const T = [...F, 'util.Comparator', 'util.List', S];
const DIR = '    Path dir = Files.createTempDirectory("zad");\n';
const DEL = `

static void deleteTree(Path root) throws IOException {
    List<Path> paths;
    try (Stream<Path> walk = Files.walk(root)) {
        paths = walk.sorted(Comparator.reverseOrder()).toList();
    }
    for (Path p : paths) Files.delete(p);
}`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: '`Path` mówi, gdzie leży plik. `Files` robi z nim resztę: czyta, zapisuje, kopiuje, przenosi i usuwa. Krótki plik odczytasz jedną linią, bez strumieni. A gdy coś się nie uda, dostaniesz wyjątek, który mówi dlaczego.' },
    { naglowek: 'Czym jest Files — i czym NIE jest', nowyNaglowek: 'Metody statyczne i konkretne wyjątki', tekst: '`Files` to zbiór metod statycznych, tak jak `Math`. Nie tworzysz obiektu, tylko piszesz `Files.metoda(path)`.\n\nWażna różnica wobec starej klasy `File`: zamiast samego `false` dostajesz wyjątek z nazwą przyczyny, np. `NoSuchFileException` albo `FileAlreadyExistsException`. Wszystkie są rodzajem `IOException`, więc trzeba je obsłużyć.' },
    { naglowek: 'Files jako profesjonalny warsztat, File jako scyzoryk', nowyNaglowek: 'Dwóch pracowników', tekst: 'Prosisz dwie osoby o wyniesienie szafy. Pierwsza wraca i mówi tylko „nie”. Druga mówi: „nie, bo jest pełna książek”. Pierwsza to `file.delete()`, druga to `Files.delete(path)`.' },
    { naglowek: 'Trzy poziomy tworzenia struktury katalogów', nowyNaglowek: 'Tworzenie plików i katalogów', tekst: 'Tylko `createDirectories()` nie narzeka, gdy katalog już jest:', kod: `Files.createFile(path)        // pusty plik; gdy istnieje: wyjątek
Files.createDirectory(path)   // jeden katalog; rodzic musi być
Files.createDirectories(path) // cała ścieżka; gdy istnieje: nic` },
    { naglowek: 'Odczyt i zapis tekstu bez strumieni', nowyNaglowek: 'Tekst w jednej linii', tekst: '`writeString()` utworzy plik albo zastąpi całą jego treść. Domyślnie używa UTF-8, na każdym systemie i w każdej wersji.', kod: `Path plik = Path.of("notatka.txt");
Files.writeString(plik, "Ala ma kota\\n");
Files.writeString(plik, "i psa\\n", StandardOpenOption.APPEND); // dopisz

String calosc = Files.readString(plik);
List<String> wiersze = Files.readAllLines(plik); // [Ala ma kota, i psa]` },
    { naglowek: 'Praktyczny przypadek: kopiowanie i przenoszenie z jawną obsługą kolizji', nowyNaglowek: 'Praktyka: kopiowanie i przenoszenie', tekst: '`copy()` i `move()` niczego same nie nadpiszą. Zgodę dajesz przez `REPLACE_EXISTING`. Katalog docelowy musi już istnieć, a w celu podajesz pełną ścieżkę z nazwą pliku.', kod: `Path plik = Path.of("raport.txt");
Path archiwum = Path.of("archiwum");
Files.createDirectories(archiwum);
Files.copy(plik, archiwum.resolve(plik.getFileName()),
        StandardCopyOption.REPLACE_EXISTING);`, grafika: { plik: 'kolizja', svg: ['warstwy', {
      title: 'Files.copy(plik, cel)',
      alt: 'Wolny cel: kopia. Zajęty: wyjątek. Zajęty z REPLACE_EXISTING: nadpisanie. Brak katalogu: wyjątek.',
      rows: [{ name: 'cel jest wolny', desc: 'powstaje kopia', tag: 'gotowe', tone: 'ok' }, { name: 'cel już jest', desc: 'FileAlreadyExistsException', tag: 'wyjątek', tone: 'no' }, { name: 'cel już jest', desc: 'z opcją REPLACE_EXISTING', tag: 'nadpisany', tone: 'host' }, { name: 'nie ma katalogu', desc: 'NoSuchFileException', tag: 'wyjątek', tone: 'no' }],
      note: 'move() zachowuje się tak samo, ale oryginał znika.' }] } },
    { naglowek: 'Co dzieje się przy Files.walk(katalog)', nowyNaglowek: 'Przejście po drzewie katalogów', tekst: '1. `Files.walk(start)` daje strumień ścieżek z całego drzewa.\n2. Pierwszy jest sam katalog `start`, potem jego zawartość, podkatalogi i ich zawartość.\n3. Są tam pliki i katalogi razem. Same pliki wybierzesz przez `filter(Files::isRegularFile)`.\n4. Strumień trzyma otwarte katalogi, więc otwieraj go w `try ( ... )`.\n\n`Files.list(katalog)` działa podobnie, ale daje tylko jeden poziom i bez katalogu startowego.', grafika: { plik: 'walk', svg: ['warstwy', {
      title: 'Katalog a: plik x.txt i podkatalog b z y.txt',
      alt: 'walk daje a, a/b, a/b/y.txt, a/x.txt. list daje a/b i a/x.txt.',
      rows: [{ name: 'a', desc: 'katalog startowy', tag: 'tylko walk', tone: 'host' }, { name: 'a/b', desc: 'podkatalog', tag: 'walk i list', tone: 'ok' }, { name: 'a/b/y.txt', desc: 'plik głębiej', tag: 'tylko walk', tone: 'host' }, { name: 'a/x.txt', desc: 'plik', tag: 'walk i list', tone: 'ok' }],
      note: 'walk() daje tu 4 ścieżki, a list() dwie.' }] } },
    { naglowek: 'delete() rzuca wyjątek, deleteIfExists() nie', nowyNaglowek: 'delete() i deleteIfExists()', tekst: '`Files.delete()` dla brakującego pliku rzuca `NoSuchFileException`. `Files.deleteIfExists()` zwraca wtedy `false`. Użyj drugiej, gdy brak pliku jest czymś zwykłym, np. przy sprzątaniu.\n\nObie usuwają od razu, bez kosza, i obie odmówią usunięcia katalogu, w którym coś jest.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Wczytanie ustawień przy starcie programu.\n- Zapis raportu albo pliku od użytkownika.\n- Kopie zapasowe i porządkowanie starych plików.\n- Testy, które tworzą katalog tymczasowy.' },
    { naglowek: 'Pułapka: Files.delete() na niepustym katalogu', nowyNaglowek: 'Pułapka: katalog z zawartością', tekst: 'Usunięcie katalogu, w którym coś jest, kończy się `DirectoryNotEmptyException`. Podobna niespodzianka czeka w `copy()`: skopiuje katalog, ale pusty, bez plików ze środka. Oba przypadki rozwiązuje przejście po drzewie przez `walk()`.' },
    { naglowek: 'Próba usunięcia niepustego katalogu wprost', nowyNaglowek: 'Usuwanie wprost', tekst: 'Wyjątek chroni tu przed przypadkowym skasowaniem wszystkiego.', kod: `Path katalog = Path.of("dane"); // są w nim pliki
Files.delete(katalog);          // DirectoryNotEmptyException` },
    { naglowek: 'Naprawa: rekurencyjne usuwanie od najgłębszych elementów', nowyNaglowek: 'Naprawa: od środka na zewnątrz', tekst: 'Odwrócona kolejność stawia zawartość przed katalogiem. Przed usunięciem sprawdź, czy to na pewno właściwy katalog.', kod: `List<Path> sciezki;
try (Stream<Path> drzewo = Files.walk(katalog)) {
    sciezki = drzewo.sorted(Comparator.reverseOrder()).toList();
}
for (Path p : sciezki) Files.delete(p); // wyjątek nie zginie w lambdzie` },
    { naglowek: 'Kiedy Files, a kiedy strumienie z lekcji 1-6', nowyNaglowek: 'readString() czy wiersz po wierszu?', tekst: '- Mały plik: `readString()` albo `readAllLines()`. Cały trafia do pamięci.\n- Duży plik: `Files.lines()` w `try ( ... )` albo `Files.newBufferedReader()`.\n- Kopiowanie: zawsze `Files.copy()`, bez względu na rozmiar.' },
    { naglowek: 'Katalog metod klasy Files', nowyNaglowek: 'Najważniejsze metody', tekst: 'Czytanie:\n- `readString()`, `readAllLines()`, `readAllBytes()`,\n- `lines()`: strumień wierszy dla dużych plików.\n\nPisanie:\n- `writeString(path, tekst)`,\n- `write(path, bajty)` albo `write(path, listaWierszy)`.\n\nPytania:\n- `exists()`, `isRegularFile()`, `isDirectory()`, `size()`,\n- `mismatch(a, b)`: -1, gdy pliki są identyczne.\n\nZmiany:\n- `createFile()`, `createDirectories()`,\n- `copy()`, `move()`, `delete()`, `deleteIfExists()`,\n- `createTempFile()`, `createTempDirectory()`.\n\nPrzeglądanie, zawsze w `try ( ... )`:\n- `list()`: jeden poziom,\n- `walk()`: całe drzewo.', kod: `try (Stream<Path> drzewo = Files.walk(Path.of("projekt"))) {
    long ile = drzewo
            .filter(Files::isRegularFile)
            .filter(p -> p.toString().endsWith(".java"))
            .count();
    System.out.println("plików .java: " + ile);
}` },
    { naglowek: 'Podsumowanie', tekst: '`Files` pracuje na dysku, a `Path` mówi gdzie. Mały tekst czytasz przez `readString()`, a zapisujesz przez `writeString()`, które zastępuje całą treść. `copy()` i `move()` wymagają zgody na nadpisanie. `walk()`, `list()` i `lines()` otwieraj w `try ( ... )`. Katalog z zawartością usuwaj od środka.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Utwórz katalog tymczasowy, wypisz jego nazwę i sprawdź isDirectory(). Usuń go i sprawdź exists().', hint: 'Files.createTempDirectory("zad") dopisuje do nazwy losowe cyfry.', solution: imp(...F) + `public static void main(String[] args) throws IOException {
${DIR}    System.out.println(dir.getFileName());      // np. zad1234567890
    System.out.println(Files.isDirectory(dir)); // true
    Files.delete(dir);
    System.out.println(Files.exists(dir));      // false
}` },
    2: { prompt: 'Utwórz a/b/c: najpierw przez createDirectory(), potem przez createDirectories(). Wywołaj tę drugą jeszcze raz.', hint: 'Pierwsza rzuci NoSuchFileException. Druga za drugim razem nic nie zrobi.', solution: imp(...T) + `public static void main(String[] args) throws IOException {
${DIR}    Path deep = dir.resolve("a/b/c");
    try {
        Files.createDirectory(deep);
    } catch (NoSuchFileException e) {
        System.out.println("nie ma a/b");
    }
    Files.createDirectories(deep);
    Files.createDirectories(deep); // bez wyjątku
    System.out.println(Files.isDirectory(deep)); // true
    deleteTree(dir);
}${DEL}` },
    3: { prompt: 'Utwórz pusty plik i sprawdź size(). Spróbuj utworzyć go drugi raz. Zapisz do niego „żółw” i sprawdź rozmiar ponownie.', hint: 'FileAlreadyExistsException. Trzy polskie litery zajmują w UTF-8 po dwa bajty.', solution: imp(...F) + `public static void main(String[] args) throws IOException {
${DIR}    Path file = Files.createFile(dir.resolve("a.txt"));
    System.out.println(Files.size(file)); // 0
    try {
        Files.createFile(file);
    } catch (FileAlreadyExistsException e) {
        System.out.println("już istnieje");
    }
    Files.writeString(file, "żółw");
    System.out.println(Files.size(file)); // 7
    Files.delete(file);
    Files.delete(dir);
}` },
    4: { prompt: 'Dla pliku, katalogu i brakującej ścieżki wypisz exists(), isRegularFile() i isDirectory(). Która z tych metod wymaga obsługi wyjątku?', hint: 'Żadna. Dla brakującej ścieżki po prostu zwracają false.', solution: imp(...F) + `static void show(Path p) {
    System.out.println(Files.exists(p) + " " + Files.isRegularFile(p) + " " + Files.isDirectory(p));
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    show(file);                              // true true false
    show(file.getParent());                  // true false true
    show(file.resolveSibling("nie_ma.txt")); // false false false
    Files.delete(file);
}` },
    5: { prompt: 'Zapisz „Zażółć gęślą jaźń” przez writeString() i odczytaj przez readString(). Sprawdź, czy tekst jest taki sam. Potem zapisz krótszy tekst i zobacz, co zostało.', hint: 'writeString() zastępuje całą treść, więc po starym tekście nie zostaje nic.', solution: imp(...F) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    String text = "Zażółć gęślą jaźń";
    Files.writeString(file, text);
    System.out.println(Files.readString(file).equals(text)); // true
    Files.writeString(file, "kot");
    System.out.println(Files.readString(file)); // kot
    Files.delete(file);
}` },
    6: { prompt: 'Dopisz trzy wiersze do pliku, którego na początku nie ma. Każdy osobnym writeString().', hint: 'Samo APPEND nie utworzy pliku. Podaj CREATE i APPEND.', solution: imp(...F) + `public static void main(String[] args) throws IOException {
${DIR}    Path file = dir.resolve("log.txt");
    try {
        Files.writeString(file, "x", StandardOpenOption.APPEND);
    } catch (NoSuchFileException e) {
        System.out.println("samo APPEND nie tworzy pliku");
    }
    for (int i = 1; i <= 3; i++) {
        Files.writeString(file, "wpis " + i + "\\n", StandardOpenOption.CREATE, StandardOpenOption.APPEND);
    }
    System.out.println(Files.readAllLines(file)); // [wpis 1, wpis 2, wpis 3]
    Files.delete(file);
    Files.delete(dir);
}` },
    7: { prompt: 'Zapisz listę wierszy przez Files.write() i odczytaj przez readAllLines(). Wypisz z numerami od 1.', hint: 'Files.write(path, List.of(...)) sam dopisze koniec wiersza po każdym.', solution: imp(...F, 'util.List') + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    Files.write(file, List.of("mleko", "chleb", "ser"));
    List<String> lines = Files.readAllLines(file);
    for (int i = 0; i < lines.size(); i++) {
        System.out.println((i + 1) + ". " + lines.get(i));
    }
    Files.delete(file);
}` },
    8: { prompt: 'Zapisz bajty {10, -1, 0, 127} i odczytaj je. Spróbuj potem odczytać ten sam plik przez readString().', hint: 'Bajt -1 nie jest poprawnym UTF-8, więc readString() rzuci MalformedInputException.', solution: imp(...F, 'nio.charset.MalformedInputException', 'util.Arrays') + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".bin");
    Files.write(file, new byte[]{10, -1, 0, 127});
    System.out.println(Arrays.toString(Files.readAllBytes(file))); // [10, -1, 0, 127]
    try {
        Files.readString(file);
    } catch (MalformedInputException e) {
        System.out.println("to nie jest tekst w UTF-8");
    }
    Files.delete(file);
}` },
    9: { prompt: 'Skopiuj plik, zmień oryginał i skopiuj jeszcze raz: najpierw bez opcji, potem z REPLACE_EXISTING. Wypisz treść kopii po każdym kroku.', hint: 'Po FileAlreadyExistsException kopia zostaje taka, jaka była.', solution: imp(...F) + `public static void main(String[] args) throws IOException {
${DIR}    Path source = dir.resolve("a.txt"), copy = dir.resolve("b.txt");
    Files.writeString(source, "wersja 1");
    Files.copy(source, copy);
    Files.writeString(source, "wersja 2");
    try {
        Files.copy(source, copy);
    } catch (FileAlreadyExistsException e) {
        System.out.println(Files.readString(copy)); // wersja 1
    }
    Files.copy(source, copy, StandardCopyOption.REPLACE_EXISTING);
    System.out.println(Files.readString(copy)); // wersja 2
    Files.delete(source);
    Files.delete(copy);
    Files.delete(dir);
}` },
    10: { prompt: 'Przenieś plik do podkatalogu archiwum. Pokaż, co się stanie, gdy w celu podasz sam katalog zamiast katalogu z nazwą pliku.', hint: 'move(plik, archiwum) znaczy „nazwij plik archiwum”, a ta nazwa jest zajęta.', solution: imp(...T) + `public static void main(String[] args) throws IOException {
${DIR}    Path file = Files.writeString(dir.resolve("a.txt"), "treść");
    Path archive = Files.createDirectory(dir.resolve("archiwum"));
    try {
        Files.move(file, archive);
    } catch (FileAlreadyExistsException e) {
        System.out.println("archiwum już istnieje");
    }
    Path moved = Files.move(file, archive.resolve(file.getFileName()));
    System.out.println(Files.exists(file) + " " + Files.readString(moved)); // false treść
    deleteTree(dir);
}${DEL}` },
    11: { prompt: 'W drzewie katalogów znajdź pliki .txt. Wypisz ich ścieżki względem katalogu głównego, alfabetycznie. Katalog o nazwie „x.txt” ma być pominięty.', hint: 'isRegularFile, potem p.toString().endsWith(".txt"), potem root.relativize(p).', solution: imp(...T) + `public static void main(String[] args) throws IOException {
${DIR}    Files.createDirectories(dir.resolve("b/x.txt")); // katalog z mylącą nazwą
    Files.createFile(dir.resolve("a.txt"));
    Files.createFile(dir.resolve("b/c.txt"));
    Files.createFile(dir.resolve("b/d.csv"));
    try (Stream<Path> walk = Files.walk(dir)) {
        walk.filter(Files::isRegularFile)
            .filter(p -> p.toString().endsWith(".txt"))
            .map(dir::relativize)
            .sorted()
            .forEach(System.out::println); // a.txt, b/c.txt
    }
    deleteTree(dir);
}${DEL}` },
    12: { prompt: 'Policz pliki i katalogi w drzewie jednym przejściem. Nie licz katalogu startowego.', hint: 'skip(1) pominie katalog startowy. Podział zrobi Collectors.partitioningBy().', solution: imp(...F, 'util.Comparator', 'util.List', 'util.Map', 'util.stream.Collectors', S) + `public static void main(String[] args) throws IOException {
${DIR}    Files.createDirectories(dir.resolve("a/b"));
    Files.createFile(dir.resolve("a/1.txt"));
    Files.createFile(dir.resolve("a/b/2.txt"));
    Files.createFile(dir.resolve("3.txt"));
    try (Stream<Path> walk = Files.walk(dir)) {
        Map<Boolean, Long> counts = walk.skip(1)
            .collect(Collectors.partitioningBy(Files::isRegularFile, Collectors.counting()));
        System.out.println("pliki " + counts.get(true) + ", katalogi " + counts.get(false)); // pliki 3, katalogi 2
    }
    deleteTree(dir);
}${DEL}` },
    13: { prompt: 'Policz łączny rozmiar plików w drzewie. Błąd odczytu ma być widoczny, a nie zamieniony na 0.', hint: 'W lambdzie zamień IOException na UncheckedIOException.', solution: imp('io.UncheckedIOException', ...T) + `static long size(Path file) {
    try {
        return Files.size(file);
    } catch (IOException e) {
        throw new UncheckedIOException(e);
    }
}

static long totalSize(Path root) throws IOException {
    try (Stream<Path> walk = Files.walk(root)) {
        return walk.filter(Files::isRegularFile).mapToLong(p -> size(p)).sum();
    }
}

public static void main(String[] args) throws IOException {
${DIR}    Files.createDirectory(dir.resolve("sub"));
    Files.writeString(dir.resolve("a.txt"), "x".repeat(100));
    Files.writeString(dir.resolve("sub/b.txt"), "x".repeat(50));
    System.out.println(totalSize(dir)); // 150
    deleteTree(dir);
}${DEL}` },
    14: { prompt: 'Usuń brakujący plik przez delete() i przez deleteIfExists(). Potem spróbuj deleteIfExists() na katalogu z plikiem.', hint: 'deleteIfExists() też rzuca DirectoryNotEmptyException.', solution: imp(...T) + `public static void main(String[] args) throws IOException {
${DIR}    Path missing = dir.resolve("nie_ma.txt");
    try {
        Files.delete(missing);
    } catch (NoSuchFileException e) {
        System.out.println("nie ma pliku");
    }
    System.out.println(Files.deleteIfExists(missing)); // false
    Files.createFile(dir.resolve("a.txt"));
    try {
        Files.deleteIfExists(dir);
    } catch (DirectoryNotEmptyException e) {
        System.out.println("katalog nie jest pusty");
    }
    deleteTree(dir);
}${DEL}` },
    15: { prompt: 'Skopiuj wszystkie pliki z jednego katalogu do drugiego, bez podkatalogów. Pierwszy błąd ma przerwać kopiowanie.', hint: 'Zbierz ścieżki przez toList() i kopiuj w zwykłej pętli for.', solution: imp(...T) + `static int copyFiles(Path source, Path target) throws IOException {
    List<Path> files;
    try (Stream<Path> list = Files.list(source)) {
        files = list.filter(Files::isRegularFile).toList();
    }
    for (Path file : files) Files.copy(file, target.resolve(file.getFileName()));
    return files.size();
}

public static void main(String[] args) throws IOException {
${DIR}    Path source = Files.createDirectory(dir.resolve("z")), target = Files.createDirectory(dir.resolve("do"));
    for (int i = 1; i <= 3; i++) Files.writeString(source.resolve(i + ".txt"), "treść " + i);
    Files.createDirectory(source.resolve("podkatalog"));
    System.out.println(copyFiles(source, target));                 // 3
    System.out.println(Files.readString(target.resolve("2.txt"))); // treść 2
    deleteTree(dir);
}${DEL}` },
    16: { prompt: 'Wypisz trzy największe pliki w drzewie, od największego, z rozmiarem.', hint: 'Zapamiętaj rozmiar w rekordzie, żeby nie pytać dysku przy każdym porównaniu.', solution: imp('io.UncheckedIOException', ...T) + `record Entry(Path path, long size) {
    static Entry of(Path path) {
        try {
            return new Entry(path, Files.size(path));
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}

public static void main(String[] args) throws IOException {
${DIR}    for (int size : new int[]{10, 500, 30, 200, 5}) {
        Files.writeString(dir.resolve("p" + size + ".txt"), "x".repeat(size));
    }
    try (Stream<Path> walk = Files.walk(dir)) {
        walk.filter(Files::isRegularFile)
            .map(Entry::of)
            .sorted(Comparator.comparingLong(Entry::size).reversed())
            .limit(3)
            .forEach(e -> System.out.println(e.path().getFileName() + " " + e.size())); // 500, 200, 30
    }
    deleteTree(dir);
}${DEL}` },
    17: { prompt: 'Dla tego samego katalogu porównaj liczbę ścieżek z list(), walk() i walk() z ograniczeniem do jednego poziomu.', hint: 'Files.walk(dir, 1) daje to co list() i dodatkowo katalog startowy.', solution: imp(...T) + `static long count(Stream<Path> stream) {
    try (stream) {
        return stream.count();
    }
}

public static void main(String[] args) throws IOException {
${DIR}    Files.createDirectory(dir.resolve("sub"));
    Files.createFile(dir.resolve("a.txt"));
    Files.createFile(dir.resolve("sub/b.txt"));
    System.out.println(count(Files.list(dir)));    // 2
    System.out.println(count(Files.walk(dir, 1))); // 3
    System.out.println(count(Files.walk(dir)));    // 4
    deleteTree(dir);
}${DEL}` },
    18: { prompt: 'Zmień rozszerzenie wszystkich plików .txt w drzewie na .bak. Plik „a.txt.txt” ma się stać „a.txt.bak”.', hint: 'replace(".txt", "") usunęłoby oba. Odetnij 4 ostatnie znaki przez substring().', solution: imp(...T) + `public static void main(String[] args) throws IOException {
${DIR}    Files.createDirectory(dir.resolve("sub"));
    Files.createFile(dir.resolve("a.txt.txt"));
    Files.createFile(dir.resolve("sub/b.txt"));
    List<Path> files;
    try (Stream<Path> walk = Files.walk(dir)) {
        files = walk.filter(p -> Files.isRegularFile(p) && p.toString().endsWith(".txt")).toList();
    }
    for (Path file : files) {
        String name = file.getFileName().toString();
        String base = name.substring(0, name.length() - ".txt".length());
        Files.move(file, file.resolveSibling(base + ".bak"));
    }
    System.out.println(Files.exists(dir.resolve("a.txt.bak"))); // true
    System.out.println(Files.exists(dir.resolve("sub/b.bak"))); // true
    deleteTree(dir);
}${DEL}` },
    19: { prompt: 'Utwórz 10 plików tymczasowych w swoim katalogu. Sprawdź, że mają różne nazwy, i usuń je.', hint: 'createTempFile(katalog, "tmp", ".txt"). Nazwy zbierz do Set.', solution: imp(...F, 'util.HashSet', 'util.Set') + `public static void main(String[] args) throws IOException {
${DIR}    Set<Path> files = new HashSet<>();
    for (int i = 0; i < 10; i++) files.add(Files.createTempFile(dir, "tmp", ".txt"));
    System.out.println(files.size()); // 10
    for (Path file : files) Files.delete(file);
    Files.delete(dir);
    System.out.println(Files.exists(dir)); // false
}` },
    20: { prompt: 'Napisz deleteTree(Path), która usuwa katalog z zawartością. Wypisz kolejność usuwania. Najpierw pokaż, że zwykłe delete() odmawia.', hint: 'walk() daje katalog przed zawartością, więc odwróć kolejność.', solution: imp(...T) + `static void deleteTree(Path root) throws IOException {
    List<Path> paths;
    try (Stream<Path> walk = Files.walk(root)) {
        paths = walk.sorted(Comparator.reverseOrder()).toList();
    }
    for (Path p : paths) {
        System.out.println("usuwam " + p.getFileName());
        Files.delete(p);
    }
}

public static void main(String[] args) throws IOException {
${DIR}    Path root = Files.createDirectories(dir.resolve("a/b")).getParent();
    Files.createFile(root.resolve("b/c.txt"));
    try {
        Files.delete(root);
    } catch (DirectoryNotEmptyException e) {
        System.out.println("nie jest pusty");
    }
    deleteTree(root); // c.txt, b, a
    System.out.println(Files.exists(root)); // false
    Files.delete(dir);
}` },
    21: { prompt: 'Napisz printTree(Path): całe drzewo z wcięciami, dwie spacje na poziom. Katalog główny ma być bez wcięcia, a jego pliki o jeden poziom głębiej.', hint: 'Policz poziom jako p.getNameCount() - root.getNameCount(). Metoda relativize() dla samego katalogu dałaby 1, a nie 0.', solution: imp(...T) + `static void printTree(Path root) throws IOException {
    try (Stream<Path> walk = Files.walk(root)) {
        walk.sorted().forEach(p -> {
            int level = p.getNameCount() - root.getNameCount();
            System.out.println("  ".repeat(level) + p.getFileName());
        });
    }
}

public static void main(String[] args) throws IOException {
${DIR}    Path root = Files.createDirectory(dir.resolve("projekt"));
    Files.createDirectories(root.resolve("src/model"));
    Files.createFile(root.resolve("README"));
    Files.createFile(root.resolve("src/Main.java"));
    Files.createFile(root.resolve("src/model/User.java"));
    printTree(root);
    deleteTree(dir);
}${DEL}` },
    22: { prompt: 'Znajdź grupy plików o identycznej treści. Najpierw podziel je według rozmiaru, a treść porównuj tylko w grupach.', hint: 'Files.mismatch(a, b) == -1 oznacza pliki identyczne.', solution: imp(...F, 'util.ArrayList', 'util.Comparator', 'util.HashMap', 'util.List', 'util.Map', S) + `static List<List<Path>> duplicates(Path root) throws IOException {
    List<Path> files;
    try (Stream<Path> walk = Files.walk(root)) {
        files = walk.filter(Files::isRegularFile).sorted().toList();
    }
    Map<Long, List<List<Path>>> bySize = new HashMap<>();
    for (Path file : files) {
        List<List<Path>> groups = bySize.computeIfAbsent(Files.size(file), k -> new ArrayList<>());
        List<Path> match = null;
        for (List<Path> group : groups) {
            if (Files.mismatch(group.getFirst(), file) == -1) match = group;
        }
        if (match == null) groups.add(match = new ArrayList<>());
        match.add(file);
    }
    return bySize.values().stream().flatMap(List::stream).filter(g -> g.size() > 1).toList();
}

public static void main(String[] args) throws IOException {
${DIR}    String[][] data = {{"a.txt", "kot"}, {"b.txt", "las"}, {"c.txt", "kot"}, {"d.txt", "długi tekst"}};
    for (String[] d : data) Files.writeString(dir.resolve(d[0]), d[1]);
    for (List<Path> group : duplicates(dir)) {
        System.out.println(group.stream().map(Path::getFileName).toList()); // [a.txt, c.txt]
    }
    deleteTree(dir);
}${DEL}` },
    23: { prompt: 'Napisz copyTree(z, do), która kopiuje katalog z całą zawartością. Pokaż wcześniej, że samo Files.copy() kopiuje pusty katalog.', hint: 'Cel dla każdej ścieżki: target.resolve(source.relativize(p)).', solution: imp(...T) + `static void copyTree(Path source, Path target) throws IOException {
    List<Path> paths;
    try (Stream<Path> walk = Files.walk(source)) {
        paths = walk.toList(); // katalog zawsze przed zawartością
    }
    for (Path p : paths) {
        Path to = target.resolve(source.relativize(p));
        if (Files.isDirectory(p)) Files.createDirectories(to);
        else Files.copy(p, to, StandardCopyOption.REPLACE_EXISTING);
    }
}

public static void main(String[] args) throws IOException {
${DIR}    Path source = dir.resolve("projekt");
    Files.createDirectories(source.resolve("src"));
    Files.writeString(source.resolve("src/A.java"), "class A { }");
    Path empty = Files.copy(source, dir.resolve("pusta"));
    System.out.println(Files.exists(empty.resolve("src"))); // false
    copyTree(source, dir.resolve("kopia"));
    System.out.println(Files.readString(dir.resolve("kopia/src/A.java"))); // class A { }
    deleteTree(dir);
}${DEL}` },
    24: { prompt: 'Zrób rotację logów: app.log staje się app.log.1, stary .1 staje się .2, a trzymasz najwyżej dwie kopie. Wywołaj ją trzy razy, za każdym razem z nową treścią.', hint: 'Zacznij od najwyższego numeru, żeby niczego nie nadpisać przed przeniesieniem.', solution: imp(...T) + `static void rotate(Path log, int max) throws IOException {
    for (int i = max - 1; i >= 0; i--) {
        Path from = i == 0 ? log : log.resolveSibling(log.getFileName() + "." + i);
        Path to = log.resolveSibling(log.getFileName() + "." + (i + 1));
        if (Files.exists(from)) Files.move(from, to, StandardCopyOption.REPLACE_EXISTING);
    }
}

public static void main(String[] args) throws IOException {
${DIR}    Path log = dir.resolve("app.log");
    for (int day = 1; day <= 3; day++) {
        Files.writeString(log, "dzień " + day);
        rotate(log, 2);
    }
    System.out.println(Files.exists(log));                         // false, powstanie przy następnym zapisie
    System.out.println(Files.readString(dir.resolve("app.log.1"))); // dzień 3
    System.out.println(Files.readString(dir.resolve("app.log.2"))); // dzień 2, dzień 1 przepadł
    deleteTree(dir);
}${DEL}` },
    25: { prompt: 'Policz słowa we wszystkich plikach .txt w drzewie. Pusty plik ma dać 0.', hint: '"".split("\\\\s+") zwraca tablicę z jednym pustym napisem, więc pusty tekst obsłuż osobno.', solution: imp(...T) + `static long words(Path file) throws IOException {
    String text = Files.readString(file).strip();
    return text.isEmpty() ? 0 : text.split("\\\\s+").length;
}

public static void main(String[] args) throws IOException {
${DIR}    Files.writeString(dir.resolve("a.txt"), "Ala ma\\n  kota");
    Files.writeString(dir.resolve("b.txt"), "");
    Files.writeString(dir.resolve("c.csv"), "to się nie liczy");
    List<Path> files;
    try (Stream<Path> walk = Files.walk(dir)) {
        files = walk.filter(p -> p.toString().endsWith(".txt")).toList();
    }
    long sum = 0;
    for (Path file : files) sum += words(file);
    System.out.println(sum); // 3
    deleteTree(dir);
}${DEL}` },
    26: { prompt: 'Napisz largerThan(root, bajty) zwracającą listę plików większych niż próg. Użyj Files.find(), które podaje też rozmiar pliku.', hint: 'Files.find(root, Integer.MAX_VALUE, (p, a) -> a.isRegularFile() && a.size() > bajty). Nie trzeba łapać wyjątku w lambdzie.', solution: imp(...T) + `static List<Path> largerThan(Path root, long bytes) throws IOException {
    try (Stream<Path> found = Files.find(root, Integer.MAX_VALUE,
            (path, attributes) -> attributes.isRegularFile() && attributes.size() > bytes)) {
        return found.sorted().toList();
    }
}

public static void main(String[] args) throws IOException {
${DIR}    for (int size : new int[]{10, 100, 101}) {
        Files.writeString(dir.resolve("p" + size + ".txt"), "x".repeat(size));
    }
    for (Path p : largerThan(dir, 100)) System.out.println(p.getFileName()); // p101.txt
    deleteTree(dir);
}${DEL}` },
    27: { prompt: 'Napisz sync(z, do): kopiuje pliki brakujące i zmienione, a takie same pomija. Zwraca liczbę skopiowanych. Wywołaj dwa razy.', hint: 'Za drugim razem wynik powinien wynosić 0. Treść porówna Files.mismatch().', solution: imp(...T) + `static int sync(Path source, Path target) throws IOException {
    List<Path> files;
    try (Stream<Path> list = Files.list(source)) {
        files = list.filter(Files::isRegularFile).toList();
    }
    int copied = 0;
    for (Path file : files) {
        Path to = target.resolve(file.getFileName());
        if (Files.exists(to) && Files.mismatch(file, to) == -1) continue;
        Files.copy(file, to, StandardCopyOption.REPLACE_EXISTING);
        copied++;
    }
    return copied;
}

public static void main(String[] args) throws IOException {
${DIR}    Path source = Files.createDirectory(dir.resolve("z")), target = Files.createDirectory(dir.resolve("do"));
    Files.writeString(source.resolve("nowy.txt"), "a");
    Files.writeString(source.resolve("zmieniony.txt"), "nowa treść");
    Files.writeString(target.resolve("zmieniony.txt"), "stara treść");
    Files.writeString(source.resolve("ten_sam.txt"), "b");
    Files.writeString(target.resolve("ten_sam.txt"), "b");
    System.out.println(sync(source, target)); // 2
    System.out.println(sync(source, target)); // 0
    deleteTree(dir);
}${DEL}` },
    28: { prompt: 'Napisz klasę TempWorkspace: tworzy katalog tymczasowy, ma addFile() i listFiles(), a sprząta sama po wyjściu z try ( ... ), także po wyjątku.', hint: 'Zaimplementuj AutoCloseable. W close() usuń drzewo.', solution: imp(...T) + `static class TempWorkspace implements AutoCloseable {
    final Path dir = Files.createTempDirectory("praca");

    TempWorkspace() throws IOException { }

    void addFile(String name, String content) throws IOException {
        Path file = dir.resolve(name);
        Files.createDirectories(file.getParent());
        Files.writeString(file, content);
    }

    List<String> listFiles() throws IOException {
        try (Stream<Path> walk = Files.walk(dir)) {
            return walk.filter(Files::isRegularFile)
                .map(p -> dir.relativize(p).toString().replace('\\\\', '/')).sorted().toList();
        }
    }

    @Override
    public void close() throws IOException {
        deleteTree(dir);
    }
}

public static void main(String[] args) throws IOException {
    Path remembered = null;
    try (TempWorkspace workspace = new TempWorkspace()) {
        remembered = workspace.dir;
        workspace.addFile("a.txt", "1");
        workspace.addFile("sub/b.txt", "2");
        System.out.println(workspace.listFiles()); // [a.txt, sub/b.txt]
        throw new IllegalStateException("awaria");
    } catch (IllegalStateException e) {
        System.out.println(Files.exists(remembered)); // false, posprzątane
    }
}${DEL}` },
    29: { prompt: 'Połącz pliki .csv z katalogu w jeden, z nagłówkiem tylko raz. Plik z innym nagłówkiem ma dać wyjątek, a pusty plik pomiń. Wynik zapisz w tym samym katalogu i nie dołącz go do samego siebie.', hint: 'Listę plików zbierz przed utworzeniem wyniku i pomiń w niej plik wynikowy.', solution: imp(...F, 'util.ArrayList', 'util.Comparator', 'util.List', S) + `static void merge(Path dir, Path output) throws IOException {
    List<Path> files;
    try (Stream<Path> list = Files.list(dir)) {
        files = list.filter(p -> p.toString().endsWith(".csv") && !p.equals(output)).sorted().toList();
    }
    List<String> result = new ArrayList<>();
    for (Path file : files) {
        List<String> lines = Files.readAllLines(file);
        if (lines.isEmpty()) continue;
        if (result.isEmpty()) result.add(lines.getFirst());
        else if (!result.getFirst().equals(lines.getFirst())) {
            throw new IOException("inny nagłówek: " + file.getFileName());
        }
        result.addAll(lines.subList(1, lines.size()));
    }
    Files.write(output, result);
}

public static void main(String[] args) throws IOException {
${DIR}    Files.write(dir.resolve("1.csv"), List.of("imię,wiek", "Ala,20"));
    Files.write(dir.resolve("2.csv"), List.of("imię,wiek", "Jan,30", "Ola,40"));
    Files.createFile(dir.resolve("3.csv"));
    Path output = dir.resolve("razem.csv");
    merge(dir, output);
    merge(dir, output); // drugi raz daje to samo
    System.out.println(Files.readAllLines(output)); // [imię,wiek, Ala,20, Jan,30, Ola,40]
    deleteTree(dir);
}${DEL}` },
    30: { prompt: 'Przenieś do podkatalogu archiwum pliki z rokiem w nazwie mniejszym niż podany, np. raport_2023.txt dla 2025. Pliki bez roku zostaw. Zwróć liczbę przeniesionych.', hint: 'Wzór (?<!\\\\d)\\\\d{4}(?!\\\\d) znajdzie dokładnie cztery cyfry, a nie kawałek dłuższej liczby.', solution: imp(...F, 'util.Comparator', 'util.List', 'util.regex.Matcher', 'util.regex.Pattern', S) + `static final Pattern YEAR = Pattern.compile("(?<!\\\\d)\\\\d{4}(?!\\\\d)");

static int archive(Path dir, int beforeYear) throws IOException {
    List<Path> files;
    try (Stream<Path> list = Files.list(dir)) {
        files = list.filter(Files::isRegularFile).toList();
    }
    Path archive = Files.createDirectories(dir.resolve("archiwum"));
    int moved = 0;
    for (Path file : files) {
        Matcher matcher = YEAR.matcher(file.getFileName().toString());
        if (matcher.find() && Integer.parseInt(matcher.group()) < beforeYear) {
            Files.move(file, archive.resolve(file.getFileName()));
            moved++;
        }
    }
    return moved;
}

public static void main(String[] args) throws IOException {
${DIR}    for (String name : List.of("raport_2023.txt", "raport_2024.txt", "raport_2026.txt", "notatka.txt", "nr_123456.txt")) {
        Files.createFile(dir.resolve(name));
    }
    System.out.println(archive(dir, 2025)); // 2
    try (Stream<Path> list = Files.list(dir.resolve("archiwum"))) {
        list.map(Path::getFileName).sorted().forEach(System.out::println); // raport_2023.txt, raport_2024.txt
    }
    deleteTree(dir);
}${DEL}` },
  },
  quiz: {
    1: Q('A', 'Jak używa się klasy Files?', ['Files.metoda(path)', 'new Files(path).metoda()', 'path.files().metoda()', 'Files path = new Files()'], 'Ma tylko metody statyczne, tak jak Math. Obiektu nie utworzysz.'),
    2: Q('C', 'file.delete() zwróciło false i nie wiesz czemu. Co da Files.delete()?', ['Też false', 'Kod błędu jako int', 'Wyjątek nazwany od przyczyny', 'Drugą próbę usunięcia'], 'Np. NoSuchFileException albo DirectoryNotEmptyException.'),
    3: Q('A', 'Files.readString("a.txt") się nie kompiluje. Co poprawić?', ['Podać Path.of("a.txt")', 'Podać new File("a.txt")', 'Dodać .toString()', 'Użyć apostrofów'], 'Metody Files przyjmują Path, a nie napis.'),
    4: Q('D', 'Kompilator każe obsłużyć wyjątek przy Files.readString(). Jaki?', ['FileException', 'NullPointerException', 'RuntimeException', 'IOException'], 'NoSuchFileException i pozostałe to jego rodzaje, więc jeden catch złapie wszystkie.'),
    5: Q('D', 'Która metoda Files nie wymaga obsługi wyjątku?', ['size()', 'readString()', 'delete()', 'exists()'], 'Po prostu zwraca false. Tak samo działają isDirectory() i isRegularFile().'),
    6: Q('A', 'Piszesz nowy program. Czym odczytasz mały plik tekstowy?', ['Files.readString(path)', 'new File(path).read()', 'path.readString()', 'System.in.read()'], 'Jedna linia, bez zamykania czegokolwiek.'),
    7: Q('A', 'Files.readString() nie istnieje w twoim projekcie. Jaka może być przyczyna?', ['Projekt działa na Javie 8', 'Plik jest za duży', 'Brakuje obiektu Files', 'To Windows'], 'Metoda pojawiła się w Javie 11. Wcześniej używano readAllBytes() albo readAllLines().'),
    8: Q('A', 'Files.writeString(p, "a") tworzy plik. Czy trzeba go potem zamknąć?', ['Nie, metoda robi to sama', 'Tak, Files.close()', 'Tak, p.close()', 'Tylko na Windows'], 'Zamykać trzeba to, co zwraca strumień: lines(), list(), walk() i newBufferedReader().'),
    9: Q('B', 'Files.copy(a, b). Co jest czym?', ['a to cel, b to źródło', 'a to źródło, b to cel', 'Kolejność nie ma znaczenia', 'a i b to katalogi'], 'Czytaj: skopiuj a do b. Tak samo jest w move().'),
    10: Q('C', 'Test potrzebuje własnego, pustego katalogu. Co wybrać?', ['Files.createDirectory("test")', 'Path.of("")', 'Files.createTempDirectory("test")', 'Files.walk()'], 'Dostaniesz nową nazwę za każdym razem, więc testy sobie nie przeszkodzą. Usuń go na końcu.'),
    11: Q('D', 'createFile() na pliku, który już istnieje. Co się stanie?', ['Plik zostanie wyczyszczony', 'Nic', 'Zwróci false', 'FileAlreadyExistsException'], 'Treść jest bezpieczna. Plik wyczyściłoby writeString().'),
    12: Q('B', 'Path p = Files.createFile(x). Co jest w p?', ['true', 'Ścieżka do nowego pliku', 'Otwarty plik', 'Pusty napis'], 'Dzięki temu możesz od razu wywołać na wyniku kolejną metodę.'),
    13: Q('A', 'Katalog wynik/2026 może istnieć lub nie. Co wywołasz?', ['createDirectories()', 'createDirectory()', 'createFile()', 'delete(), a potem createDirectory()'], 'Utworzy, co trzeba, a gdy wszystko jest, nic nie zrobi.'),
    14: Q('C', 'createDirectory("a/b"), a nie ma katalogu a. Co poleci?', ['Nic, powstaną oba', 'DirectoryNotEmptyException', 'NoSuchFileException', 'FileAlreadyExistsException'], 'Brakującym „plikiem” jest tu katalog wyżej.'),
    15: Q('C', 'createDirectories(p), a p to istniejący zwykły plik. Co się stanie?', ['Plik zamieni się w katalog', 'Nic', 'FileAlreadyExistsException', 'Katalog powstanie obok'], 'Metoda przymyka oko tylko wtedy, gdy istnieje katalog.'),
    16: Q('D', 'Jak sprawdzić rozmiar pliku w bajtach?', ['path.length()', 'Files.length(path)', 'path.size()', 'Files.size(path)'], 'length() było w klasie File. Path sam rozmiaru nie zna.'),
    17: Q('A', 'Co wypisze:', ['7', '4', '8', '5'], 'size() liczy bajty. ż, ó i ł zajmują w UTF-8 po dwa, a w jeden.', M('', 'Path p = Files.createTempFile("a", ".txt");\nFiles.writeString(p, "żółw");\nSystem.out.println(Files.size(p));\nFiles.delete(p);')),
    18: Q('B', 'Files.size() dla brakującego pliku. Czym różni się od file.length()?', ['Niczym, oba dają 0', 'Rzuca wyjątek zamiast 0', 'Zwraca -1', 'Zwraca null'], 'Dzięki temu nie pomylisz pustego pliku z brakującym.'),
    19: Q('A', 'if (Files.exists(p)) Files.delete(p); Czy wyjątek jest nadal możliwy?', ['Tak, plik może zniknąć po drodze', 'Nie, sprawdzenie wystarczy', 'Tak, ale tylko dla katalogu', 'Nie, delete() nie rzuca'], 'Krótsze i pewniejsze jest deleteIfExists(p).'),
    20: Q('D', 'Files.exists() zwróciło false. Co to może znaczyć poza brakiem pliku?', ['Plik jest pusty', 'Plik jest ukryty', 'Plik jest za duży', 'Brak prawa, by to sprawdzić'], 'Metoda nie odróżnia tych przypadków. Odczyt rzuciłby AccessDeniedException.'),
    21: Q('B', 'Co wypisze:', ['długi tekstkot', 'kot', 'kotgi tekst', 'wyjątek'], 'writeString() najpierw czyści plik, więc ze starego tekstu nic nie zostaje.', M('', 'Path p = Files.createTempFile("a", ".txt");\nFiles.writeString(p, "długi tekst");\nFiles.writeString(p, "kot");\nSystem.out.println(Files.readString(p));\nFiles.delete(p);')),
    22: Q('C', 'Dopisujesz do logu, którego może jeszcze nie być. Jakie opcje?', ['APPEND', 'CREATE', 'CREATE i APPEND', 'CREATE_NEW'], 'Samo APPEND dla brakującego pliku rzuci NoSuchFileException.'),
    23: Q('A', 'Plik ma 3 GB, a wołasz readString(). Czego się spodziewać?', ['Błędu braku pamięci', 'Pierwszych 2 GB', 'Pustego napisu', 'Wolniejszego, ale dobrego wyniku'], 'Cały plik musiałby się zmieścić w jednym napisie. Czytaj po wierszu przez Files.lines().'),
    24: Q('C', 'Plik to „a”, enter, „b”, enter. Co da readAllLines()?', ['[a, b, ]', '[a\\n, b\\n]', '[a, b]', '„a b”'], 'Znaki końca wiersza są usunięte, a enter na końcu nie tworzy pustego wiersza.'),
    25: Q('B', 'Files.writeString(p, tekst) zakończyło się bez wyjątku. Gdzie jest tekst?', ['W buforze Javy', 'W pliku', 'W pamięci Path', 'Trafi tam po close()'], 'Metoda otwiera, pisze i zamyka za jednym razem.'),
    26: Q('D', 'Java 11 na Windows, readString(p) bez kodowania. Jakiego użyje?', ['Tego z Windows', 'ASCII', 'Zgadnie z pliku', 'UTF-8'], 'Klasa Files zawsze zakłada UTF-8. FileReader w tej wersji wziąłby kodowanie systemu.'),
    27: Q('A', 'readString() rzuca MalformedInputException. Co jest prawdopodobne?', ['Plik ma inne kodowanie niż UTF-8', 'Pliku nie ma', 'Plik jest pusty', 'Brakuje entera na końcu'], 'Podaj właściwe kodowanie jako drugi argument, np. Charset.forName("windows-1250").'),
    28: Q('B', 'Chcesz policzyć wiersze w pliku 10 GB. Co wybrać?', ['readAllLines(p).size()', 'Files.lines(p) w try i count()', 'readString(p).length()', 'Files.size(p)'], 'lines() podaje wiersze po kolei, zamiast trzymać wszystkie w pamięci.'),
    29: Q('C', 'writeString(Path.of("wyniki/a.txt"), "x") i nie ma katalogu wyniki. Co się stanie?', ['Katalog powstanie', 'Plik trafi do bieżącego katalogu', 'NoSuchFileException', 'Nic, bez komunikatu'], 'Tworzony jest tylko plik. Wcześniej wywołaj createDirectories(p.getParent()).'),
    30: Q('D', 'readString() i readAllLines() na pustym pliku. Co wyjdzie?', ['null i null', 'wyjątki', '" " i [""]', '"" i pusta lista'], 'Pusty plik to nie błąd. Przed getFirst() na liście sprawdź isEmpty().'),
    31: Q('C', 'Masz zdjęcie jako byte[]. Jak je zapisać?', ['Files.writeString(p, bajty)', 'Files.copy(bajty, p)', 'Files.write(p, bajty)', 'Files.createFile(p, bajty)'], 'Zamiana zdjęcia na tekst by je zepsuła.'),
    32: Q('A', 'Czym odczytasz plik PDF do pamięci?', ['Files.readAllBytes(p)', 'Files.readString(p)', 'Files.readAllLines(p)', 'Files.lines(p)'], 'Pozostałe próbują zamienić bajty na litery i zwykle rzucą MalformedInputException.'),
    33: Q('B', 'Files.write(p, List.of("a", "b")). Co będzie w pliku?', ['ab', 'a i b w osobnych wierszach', '[a, b]', 'a, b'], 'Po każdym elemencie dopisywany jest koniec wiersza, także po ostatnim.'),
    34: Q('A', 'Files.copy(a, b), a plik b już jest. Co się stanie?', ['Wyjątek, b bez zmian', 'b zostanie nadpisany', 'Powstanie b(1)', 'a zostanie usunięty'], 'To FileAlreadyExistsException. Nadpisanie wymaga twojej zgody.'),
    35: Q('B', 'Kopia ma zastąpić starszą wersję. Co dodać do copy()?', ['StandardOpenOption.APPEND', 'StandardCopyOption.REPLACE_EXISTING', 'true', 'StandardOpenOption.CREATE'], 'Opcje z StandardOpenOption są do zapisu, a nie do kopiowania.'),
    36: Q('D', 'Chcesz tylko zmienić nazwę pliku. Czego użyć?', ['Files.rename()', 'Files.copy()', 'path.setName()', 'Files.move()'], 'Metody rename() nie ma. Dla systemu nowa nazwa i nowe miejsce to podobna sprawa.'),
    37: Q('D', 'Files.move(plik, archiwum), a archiwum to istniejący katalog. Co się stanie?', ['Plik trafi do środka', 'Katalog zniknie', 'Plik zmieni rozszerzenie', 'FileAlreadyExistsException'], 'Cel to pełna nowa ścieżka. Napisz archiwum.resolve(plik.getFileName()).'),
    38: Q('B', 'Co wypisze:', ['true true', 'false true', 'true false', 'false false'], 'Po przeniesieniu pod starą ścieżką nic już nie ma.', M('', 'Path a = Files.createTempFile("a", ".txt");\nPath b = a.resolveSibling(a.getFileName() + ".bak");\nFiles.move(a, b);\nSystem.out.println(Files.exists(a) + " " + Files.exists(b));\nFiles.delete(b);')),
    39: Q('C', 'Kopiujesz plik 20 GB przez Files.copy(). Czy zabraknie pamięci?', ['Tak, zawsze', 'Tak, powyżej 2 GB', 'Nie, kopiuje po kawałku', 'Nie, bo kopiuje tylko nazwę'], 'Kłopot byłby przy readAllBytes(), które wczytuje całość.'),
    40: Q('B', 'Files.writeString(p, "a") zwraca Path. Po co?', ['To kopia pliku', 'Żeby od razu użyć go dalej', 'To poprzednia wersja', 'To katalog pliku'], 'Np. Path p = Files.writeString(dir.resolve("a.txt"), "a").'),
    41: Q('A', 'Szukasz plików .java w projekcie z podkatalogami. Od czego zacząć?', ['Files.walk(projekt)', 'Files.list(projekt)', 'Files.lines(projekt)', 'projekt.iterator()'], 'list() pokaże tylko pierwszy poziom.'),
    42: Q('A', 'Chcesz przejść drzewo, ale tylko dwa poziomy w głąb. Jak?', ['Files.walk(start, 2)', 'Files.list(start, 2)', 'Files.walk(start).limit(2)', 'Files.walk(start).skip(2)'], 'limit(2) dałoby po prostu dwie pierwsze ścieżki.'),
    43: Q('A', 'Co wypisze:', ['1 0', '0 0', '1 1', '0 1'], 'Katalog jest pusty, ale walk() podaje także jego samego. list() nie.', M('', 'Path d = Files.createTempDirectory("a");\ntry (Stream<Path> w = Files.walk(d); Stream<Path> l = Files.list(d)) {\n    System.out.println(w.count() + " " + l.count());\n}\nFiles.delete(d);')),
    44: Q('B', 'Czemu Files.walk() otwiera się w try ( ... )?', ['Żeby było szybsze', 'Trzyma otwarte katalogi', 'Inaczej się nie skompiluje', 'Żeby posortować pliki'], 'Kod bez try też się skompiluje, ale zostawi je otwarte.'),
    45: Q('D', 'walk() daje też katalogi, a chcesz same pliki. Co dopisać?', ['.skip(1)', '.filter(Files::exists)', '.filter(Files::isDirectory)', '.filter(Files::isRegularFile)'], 'skip(1) pominie tylko katalog startowy.'),
    46: Q('D', 'filter(p -> p.endsWith(".txt")) nic nie znajduje. Czemu?', ['Brakuje gwiazdki', 'Pliki są puste', 'Trzeba użyć walk(dir, 1)', 'Path porównuje całe nazwy'], 'Napisz p.toString().endsWith(".txt").'),
    47: Q('A', 'Znalazłeś plik przez walk() i chcesz pokazać go bez długiego początku. Jak?', ['start.relativize(p)', 'p.relativize(start)', 'p.getRoot()', 'p.normalize()'], 'Odwrotna kolejność dałaby same dwie kropki, czyli drogę powrotną.'),
    48: Q('C', 'forEach(Files::delete) się nie kompiluje. Czemu?', ['delete() nie jest statyczne', 'forEach() nie działa na Path', 'Lambda nie może rzucić IOException', 'Brakuje nawiasów'], 'Zbierz ścieżki przez toList() i usuwaj w zwykłej pętli for.'),
    49: Q('B', 'Files.walk(p), a p nie istnieje. Co się stanie?', ['Pusty strumień', 'NoSuchFileException', 'null', 'Strumień z samym p'], 'Files.list() zachowa się tak samo, a dla zwykłego pliku rzuci NotDirectoryException.'),
    50: Q('C', 'Katalog ma plik i podkatalog z dwoma plikami. Ile da list()?', ['4', '3', '2', '5'], 'Tylko pierwszy poziom: plik i podkatalog. walk() dałby 5, razem z katalogiem startowym.'),
    51: Q('D', 'Brak pliku oznacza błąd w programie. Czym go usunąć?', ['deleteIfExists()', 'move()', 'exists()', 'delete()'], 'Rzuci wyjątek, więc zauważysz problem.'),
    52: Q('C', 'Sprzątasz po teście i plik mógł nie powstać. Co wybrać?', ['delete()', 'delete() w pętli', 'deleteIfExists()', 'createFile()'], 'Gdy pliku nie ma, zwróci false i nie przerwie sprzątania.'),
    53: Q('C', 'deleteIfExists() na katalogu z plikami. Co się stanie?', ['Usunie wszystko', 'Zwróci false', 'DirectoryNotEmptyException', 'Usunie same pliki'], '„IfExists” dotyczy tylko braku ścieżki. Zawartości żadna z metod nie usuwa sama.'),
    54: Q('D', 'Jaka kolejność usuwania drzewa jest dobra?', ['Taka, jak z walk()', 'Alfabetyczna', 'Dowolna', 'Odwrócona: reverseOrder()'], 'walk() podaje katalog przed zawartością, a usuwać trzeba na odwrót.'),
    55: Q('A', 'Usuwasz drzewo bez odwrócenia kolejności. Co się stanie?', ['Wyjątek już na pierwszym elemencie', 'Zostaną puste katalogi', 'Zniknie połowa', 'Nic złego'], 'Pierwszy jest katalog startowy, a on jest jeszcze pełny.'),
    56: Q('C', 'Files.delete(p) i brak pliku. Jaki wyjątek złapiesz?', ['FileNotFoundException', 'EOFException', 'NoSuchFileException', 'DirectoryNotEmptyException'], 'FileNotFoundException rzucają starsze klasy, np. FileReader. Ich nazwy łatwo pomylić.'),
    57: Q('C', 'Czym różni się wynik delete() i deleteIfExists()?', ['Niczym', 'delete() zwraca liczbę plików', 'delete() nic nie zwraca', 'deleteIfExists() zwraca Path'], 'Druga mówi true, gdy coś usunęła, i false, gdy nie było czego.'),
    58: Q('A', 'Co wypisze:', ['true false', 'true true', 'false false', 'true i wyjątek'], 'Za drugim razem pliku już nie ma, ale to nie błąd.', M('', 'Path p = Files.createTempFile("a", ".txt");\nSystem.out.print(Files.deleteIfExists(p) + " ");\nSystem.out.println(Files.deleteIfExists(p));')),
    59: Q('D', 'Usunąłeś zły plik przez Files.delete(). Jak go odzyskać?', ['Z kosza', 'Files.restore()', 'Ponownie uruchomić program', 'Z kopii zapasowej, jeśli jest'], 'Metoda omija kosz. Przed usuwaniem wypisz pełną ścieżkę.'),
    60: Q('B', 'catch (IOException e) { } w pętli usuwającej pliki. Co jest nie tak?', ['Nie skompiluje się', 'Ukrywa, że plik został', 'Łapie za mało', 'Usunie dwa razy'], 'Program zgłosi sukces, choć część plików zostanie. Przynajmniej wypisz błąd.'),
    61: Q('D', 'Jak policzyć same pliki w drzewie?', ['walk().count()', 'walk().skip(1).count()', 'list().count()', 'walk().filter(Files::isRegularFile).count()'], 'Pierwsze dwa liczą także katalogi, a trzecie nie zagląda do podkatalogów.'),
    62: Q('B', 'Files.size() w mapToLong() wymaga obsługi IOException. Co jest uczciwym rozwiązaniem?', ['Zwrócić 0', 'Rzucić UncheckedIOException', 'Zwrócić -1', 'Usunąć plik'], 'Zero zaniżyłoby sumę i nikt by tego nie zauważył.'),
    63: Q('B', 'Szukasz największego pliku w drzewie. Co po filtrze?', ['.sorted().findFirst()', '.max(Comparator.comparingLong(...))', '.count()', '.reduce(0)'], 'sorted() bez argumentu ustawia ścieżki alfabetycznie. max() zwróci Optional.'),
    64: Q('B', 'Jednym przejściem chcesz policzyć osobno pliki i katalogi. Czego użyć?', ['Dwóch count() na jednym strumieniu', 'Collectors.partitioningBy()', 'distinct()', 'limit(2)'], 'Drugiego count() nie wywołasz, bo strumienia używa się tylko raz.'),
    65: Q('D', 'Chcesz plików większych niż 1 MB, bez łapania wyjątku w lambdzie. Co pomoże?', ['Files.list()', 'Files.lines()', 'File.length()', 'Files.find(), bo podaje też rozmiar'], 'Lambda dostaje ścieżkę i jej dane: a.isRegularFile() && a.size() > 1_000_000.'),
    66: Q('B', 'Co wypisze:', ['true', '-1', '0', '3'], '-1 oznacza brak różnic. Dla różnych plików byłby to numer pierwszego innego bajtu.', M('', 'Path a = Files.createTempFile("a", ".txt");\nPath b = Files.createTempFile("b", ".txt");\nFiles.writeString(a, "kot");\nFiles.writeString(b, "kot");\nSystem.out.println(Files.mismatch(a, b));\nFiles.delete(a);\nFiles.delete(b);')),
    67: Q('D', 'Szukasz identycznych plików wśród tysięcy. Co przyspieszy pracę?', ['Czytanie treści wszystkich', 'Porównanie nazw', 'Sortowanie po dacie', 'Podział najpierw według rozmiaru'], 'Pliki o różnych rozmiarach na pewno się różnią i nie trzeba ich otwierać.'),
    68: Q('B', '"".split("\\\\s+").length przy liczeniu słów. Co wyjdzie?', ['0', '1', 'wyjątek', '-1'], 'Powstaje tablica z jednym pustym napisem. Pusty plik obsłuż osobno.'),
    69: Q('C', 'Zmieniasz nazwy plików w trakcie przechodzenia przez walk(). Co jest bezpieczniejsze?', ['Dwa razy walk()', 'forEach() z pustym catch', 'Najpierw toList(), potem zmiany', 'Równoległy strumień'], 'Strumień czyta katalog na bieżąco i mógłby zobaczyć już zmienione nazwy.'),
    70: Q('A', 'Synchronizujesz dwa katalogi. Które pliki kopiować?', ['Brakujące i zmienione', 'Wszystkie, zawsze', 'Tylko największe', 'Tylko brakujące'], 'Pomijając zmienione, zostawisz w kopii stare wersje.'),
    71: Q('B', 'Files.copy(katalog, kopia), a w katalogu są pliki. Co powstanie?', ['Pełna kopia', 'Pusty katalog', 'Kopia bez podkatalogów', 'wyjątek'], 'Bez żadnego ostrzeżenia. Przejdź drzewo przez walk() i kopiuj każdy plik.'),
    72: Q('B', 'app.log.1 ma się stać .2, a app.log ma się stać .1. Od czego zacząć?', ['Od app.log', 'Od app.log.1', 'Bez różnicy', 'Od usunięcia obu'], 'Gdybyś zaczął od app.log, nadpisałbyś .1, zanim został przeniesiony.'),
    73: Q('D', 'Rotacja logów działa raz, a potem rzuca FileAlreadyExistsException. Czego brakuje?', ['CREATE_NEW', 'createDirectories()', 'close()', 'REPLACE_EXISTING w move()'], 'Najstarsza kopia ma zostać zastąpiona, a na to trzeba się zgodzić.'),
    74: Q('D', 'Łączysz pliki CSV z tym samym nagłówkiem. O czym łatwo zapomnieć?', ['O sortowaniu wierszy', 'O kodowaniu nazw', 'O usunięciu przecinków', 'O pominięciu nagłówka w kolejnych'], 'Inaczej w środku danych pojawi się wiersz „imię,wiek”.'),
    75: Q('B', 'Program łączy *.csv z katalogu i tam zapisuje razem.csv. Za drugim razem danych jest dwa razy więcej. Czemu?', ['Pliki się zepsuły', 'Dołączył własny wynik', 'Files.list() działa dwa razy', 'Brakuje nagłówka'], 'razem.csv też pasuje do wzoru. Pomiń go albo zapisuj w innym katalogu.'),
    76: Q('D', 'Przenosisz pliki do archiwum, którego może nie być. Co przed pętlą?', ['Files.delete(archiwum)', 'Files.createFile(archiwum)', 'Files.list(archiwum)', 'Files.createDirectories(archiwum)'], 'createFile() utworzyłoby plik o nazwie archiwum.'),
    77: Q('C', 'Klasa sama tworzy katalog tymczasowy. Jak zapewnić sprzątanie po wyjątku?', ['Usuwać w konstruktorze', 'Liczyć na system', 'AutoCloseable i try ( ... )', 'Wołać cleanup() na końcu'], 'Ostatnia linia nie wykona się po wyjątku, a close() tak.'),
    78: Q('D', 'Kto usuwa pliki z createTempFile()?', ['Java po zamknięciu programu', 'Java po użyciu', 'Metoda writeString()', 'Ty'], '„Temp” mówi tylko, gdzie powstaje. Windows może ich nie ruszać miesiącami.'),
    79: Q('A', 'Dwa procesy mają nie nadpisać sobie pliku. Jaka opcja zapisu?', ['CREATE_NEW', 'CREATE', 'APPEND', 'TRUNCATE_EXISTING'], 'Tylko pierwszy utworzy plik, a drugi dostanie FileAlreadyExistsException.'),
    80: Q('A', 'Zapisujesz ustawienia i nie chcesz zostawić połowy pliku po awarii. Co zrobić?', ['Zapisać obok i zamienić przez move()', 'Zapisać dwa razy', 'Usunąć stary przed zapisem', 'Użyć APPEND'], 'Stary plik zostaje cały, aż nowy będzie gotowy. Dodaj REPLACE_EXISTING.'),
    81: Q('B', 'Files.copy(a, b) rzuca NoSuchFileException, choć a istnieje. Czego brakuje?', ['Pliku b', 'Katalogu, w którym ma być b', 'Opcji REPLACE_EXISTING', 'Prawa do a'], 'W komunikacie zobaczysz obie ścieżki: a -> b.'),
    82: Q('A', 'Files.readString(katalog). Co się stanie?', ['Wyjątek z rodziny IOException', 'Lista plików', 'Pusty napis', 'Treść pierwszego pliku'], 'Katalog nie ma tekstu. Na Windows zobaczysz AccessDeniedException, co bywa mylące.'),
    83: Q('D', 'Files.move() na katalogu z plikami, w obrębie jednego dysku. Co się stanie?', ['Przeniesie pusty katalog', 'DirectoryNotEmptyException', 'Przeniesie same pliki', 'Przeniesie całość'], 'System zmienia tylko nazwę. Na inny dysk trzeba skopiować drzewo samemu.'),
    84: Q('C', 'Kopiujesz drzewo. Czemu dla katalogów wołasz createDirectories(), a dla plików copy()?', ['Tak jest szybciej', 'copy() nie działa', 'Bo katalog z kopii może już istnieć', 'Bo katalog nie ma nazwy'], 'copy() rzuciłoby wtedy wyjątek, a createDirectories() przejdzie dalej.'),
    85: Q('C', 'Files.isDirectory(p) zwróciło false. Czy p to plik?', ['Tak', 'Tak, pusty', 'Niekoniecznie, może go nie być', 'Nie, to katalog'], 'Pytaj wprost: Files.isRegularFile(p).'),
    86: Q('C', 'Metoda używa Files.size() i nie chcesz łapać wyjątku. Co dopisać do nagłówka?', ['throws RuntimeException', 'static', 'throws IOException', 'final'], 'Obsługę przejmie wtedy ten, kto wywołuje twoją metodę.'),
    87: Q('B', 'Strumień z Files.lines() przerobiłeś przez count(). Czy możesz użyć go drugi raz?', ['Tak', 'Nie, IllegalStateException', 'Tak, po reset()', 'Nie, plik zniknął'], 'Każdy strumień działa raz. Otwórz plik ponownie.'),
    88: Q('D', 'W trakcie walk() w bloku try ( ... ) leci wyjątek. Co ze strumieniem?', ['Zostaje otwarty', 'Zaczyna od nowa', 'Pomija błędny plik', 'Zostaje zamknięty'], 'Dopiero po zamknięciu wyjątek idzie dalej. Bez try katalogi zostałyby otwarte.'),
    89: Q('D', 'walk() po całym dysku C rzuca UncheckedIOException. Skąd się bierze?', ['Za dużo plików', 'Brak pamięci', 'Zła nazwa dysku', 'Katalog bez prawa wejścia'], 'Przejście się wtedy przerywa. Files.walkFileTree() pozwala taki katalog pominąć.'),
    90: Q('A', 'Wyjątek z Files.lines() leci w środku forEach(). Jaki ma typ?', ['UncheckedIOException', 'IOException', 'FileNotFoundException', 'Error'], 'catch (IOException e) go nie złapie. Prawdziwą przyczynę ma w getCause().'),
    91: Q('B', 'Log ma ścieżkę z NoSuchFileException, a w katalogu plik jest. Co sprawdzić najpierw?', ['Wersję Javy', 'toAbsolutePath() tej ścieżki', 'Rozmiar pliku', 'Kodowanie'], 'Program mógł ruszyć z innego katalogu i szuka gdzie indziej.'),
    92: Q('B', 'Zapisałeś dane przez Files.write(p, bajty). Która metoda odda dokładnie to samo?', ['readString()', 'readAllBytes()', 'readAllLines()', 'lines()'], 'Pozostałe zamieniają bajty na znaki.'),
    93: Q('A', 'Chcesz czytać plik po wierszu przez BufferedReader. Co wywołasz?', ['Files.newBufferedReader(p)', 'new BufferedReader(p)', 'p.newReader()', 'Files.open(p)'], 'Domyślnie używa UTF-8. Zamknij go przez try ( ... ).'),
    94: Q('C', 'Masz obiekt File ze starej biblioteki. Jak użyć go w Files?', ['Files.copy(file, cel)', '(Path) file', 'file.toPath()', 'Files.of(file)'], 'File i Path to różne typy, ale zamiana jest gotowa.'),
    95: Q('C', 'Dopisujesz 100 000 wierszy przez writeString() z APPEND w pętli. Czemu to wolne?', ['Pliki rosną wolno', 'UTF-8 jest wolny', 'Każde wywołanie otwiera i zamyka plik', 'APPEND czyta cały plik'], 'Otwórz raz newBufferedWriter() albo zbierz wiersze i zapisz je jednym write().'),
    96: Q('A', 'Usuwasz drzewo podane przez użytkownika. Co sprawdzić przed startem?', ['Czy pełna ścieżka jest tam, gdzie myślisz', 'Czy ma parzystą liczbę plików', 'Czy pliki są puste', 'Czy nazwa jest krótka'], 'Pusta ścieżka oznacza bieżący katalog, więc pomyłka może skasować cały projekt.'),
    97: Q('C', 'Potrzebujesz całej treści, ale plik bywa ogromny. Co jest rozsądne?', ['Zawsze readString()', 'Zwiększyć nazwę pliku', 'Sprawdzić size() i ustalić granicę', 'Czytać go dwa razy'], 'Tak chroni się np. serwery przed zbyt dużym plikiem od użytkownika.'),
    98: Q('C', 'Ustaw od najpłytszego do najgłębszego: walk(), walk(d, 1), Files.exists().', ['walk(), walk(d, 1), exists()', 'walk(d, 1), exists(), walk()', 'exists(), walk(d, 1), walk()', 'Wszystkie sięgają tak samo'], 'Pierwsza pyta o jedną ścieżkę, druga o jej zawartość, a trzecia o całe drzewo.'),
    99: Q('D', 'Test sprawdza, czy program utworzył plik. Co jest najpewniejsze?', ['Sprawdzić, czy nie było wyjątku', 'Sprawdzić path != null', 'Zajrzeć ręcznie', 'exists() i porównanie treści'], 'Path nigdy nie jest dowodem na istnienie pliku, a sam plik może być pusty.'),
    100: Q('C', 'Trzy zadania: mały tekst, plik 5 GB po wierszu, wszystkie pliki w projekcie. Co do czego?', ['walk(), readString(), lines()', 'lines(), list(), copy()', 'readString(), lines(), walk()', 'readAllBytes() do wszystkich'], 'Dwie ostatnie otwieraj w try ( ... ).'),
  },
  grafiki: [
    { plik: 'q-opcje', pytania: [21, 22, 79], svg: ['warstwy', { title: 'Files.writeString(p, "kot", ...)',
      alt: 'Bez opcji nadpisuje, APPEND dopisuje i wymaga pliku, CREATE i APPEND tworzy lub dopisuje, CREATE_NEW tylko nowy.',
      rows: [{ name: 'bez opcji', desc: 'tworzy albo czyści i pisze od nowa', tag: 'nadpisuje', tone: 'host' }, { name: 'APPEND', desc: 'brak pliku: wyjątek', tag: 'dopisuje', tone: 'net' }, { name: 'CREATE, APPEND', desc: 'brak pliku: utworzy go', tag: 'dopisuje', tone: 'ok' }, { name: 'CREATE_NEW', desc: 'plik już jest: wyjątek', tag: 'tylko nowy', tone: 'vio' }], note: 'Do logów pasuje para CREATE i APPEND.' }] },
    { plik: 'q-list-walk', pytania: [41, 42, 43, 50, 98], svg: ['warstwy', { title: 'Katalog: 1 plik i podkatalog z 2 plikami',
      alt: 'list daje 2, walk z głębokością 1 daje 3, walk daje 5.',
      rows: [{ name: 'list(d)', desc: 'plik i podkatalog', tag: '2', tone: 'ok' }, { name: 'walk(d, 1)', desc: 'to samo i katalog startowy', tag: '3', tone: 'host' }, { name: 'walk(d)', desc: 'także dwa pliki z podkatalogu', tag: '5', tone: 'vio' }], note: 'Wszystkie otwieraj w try ( ... ).' }] },
    { plik: 'q-usuwanie', pytania: [53, 54, 55], svg: ['przeplyw', { title: 'Usuwanie drzewa a/b/c.txt',
      alt: 'walk daje a, b, c.txt; odwrócona kolejność usuwa c.txt, potem b, potem a.',
      steps: [{ code: 'walk()', lines: ['a, a/b,', 'a/b/c.txt'], tone: 'net' }, { code: 'reverseOrder()', lines: ['c.txt, b, a', 'od środka'], tone: 'host' }, { code: 'delete()', lines: ['każdy katalog', 'jest już pusty'], tone: 'ok' }],
      note: 'Bez odwrócenia poleci DirectoryNotEmptyException.' }] },
    { plik: 'q-wyjatki', pytania: [2, 11, 14, 29, 56, 81], svg: ['warstwy', { title: 'Co mówi wyjątek?',
      alt: 'NoSuchFile brak pliku lub katalogu, FileAlreadyExists nazwa zajęta, DirectoryNotEmpty coś jest w środku, AccessDenied brak praw.',
      rows: [{ name: 'NoSuchFile', desc: 'nie ma pliku albo katalogu po drodze', tag: 'brak', tone: 'no' }, { name: 'FileAlreadyExists', desc: 'nazwa jest już zajęta', tag: 'zajęte', tone: 'host' }, { name: 'DirectoryNotEmpty', desc: 'w katalogu coś zostało', tag: 'pełny', tone: 'vio' }, { name: 'AccessDenied', desc: 'brak praw albo to katalog', tag: 'odmowa', tone: 'no' }], note: 'Każda nazwa kończy się na Exception i jest rodzajem IOException.' }] },
    { plik: 'q-pamiec', pytania: [23, 28, 39, 97, 100], svg: ['warstwy', { title: 'Plik 5 GB. Ile trafia do pamięci?',
      alt: 'readString i readAllLines cały, lines po wierszu, copy małe kawałki.',
      rows: [{ name: 'readString()', desc: 'cały tekst naraz', tag: '5 GB', tone: 'no' }, { name: 'readAllLines()', desc: 'wszystkie wiersze', tag: 'ponad 5 GB', tone: 'no' }, { name: 'lines()', desc: 'kolejne wiersze', tag: 'mało', tone: 'ok' }, { name: 'copy()', desc: 'małe kawałki', tag: 'mało', tone: 'ok' }], note: 'Dla małych plików wygrywa wygoda, czyli readString().' }] },
    { plik: 'q-move', pytania: [36, 37, 76], svg: ['warstwy', { title: 'Files.move(plik, cel)',
      alt: 'Cel b.txt zmienia nazwę, cel archiwum daje wyjątek, cel archiwum/a.txt przenosi.',
      rows: [{ name: 'b.txt', desc: 'nowa nazwa w tym samym miejscu', tag: 'gotowe', tone: 'ok' }, { name: 'archiwum', desc: 'taka nazwa jest już zajęta przez katalog', tag: 'wyjątek', tone: 'no' }, { name: 'archiwum/a.txt', desc: 'pełna ścieżka z nazwą pliku', tag: 'gotowe', tone: 'ok' }], note: 'archiwum.resolve(plik.getFileName())' }] },
    { plik: 'q-bezpieczny', pytania: [80], svg: ['przeplyw', { title: 'Zapis ustawień bez ryzyka',
      alt: 'Zapis do pliku obok, potem move z REPLACE_EXISTING.',
      steps: [{ code: 'app.tmp', lines: ['zapisujesz', 'nową wersję'], tone: 'host' }, { code: 'move()', lines: ['zastępuje', 'app.conf'], tone: 'net' }, { code: 'app.conf', lines: ['zawsze cały:', 'stary lub nowy'], tone: 'ok' }],
      note: 'Awaria w połowie zapisu psuje tylko app.tmp.' }] },
  ],
};
