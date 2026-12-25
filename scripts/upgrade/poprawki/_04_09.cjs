// 04/09 Path i Paths
const M = (klasy, main) => 'import java.nio.file.*;\nimport java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.${x};\n`).join('') + '\n';
const P = 'nio.file.Path';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Klasa `File` miesza dwie sprawy: ścieżkę i pracę na dysku. Nowsza biblioteka je rozdziela. `Path` to sama ścieżka, a na dysku pracuje `Files`, którą poznasz w następnej lekcji. Tutaj nauczysz się ścieżki łączyć, skracać i rozbierać na części, a także bronić katalogu przed nazwą w rodzaju `../../haslo.txt`.' },
    { naglowek: 'Czym jest Path — i czym NIE jest', nowyNaglowek: 'Path to lista nazw', tekst: '`Path` widzi `dane/raporty/maj.txt` jako trzy elementy: `dane`, `raporty` i `maj.txt`. Nie sprawdza, czy taki plik istnieje, i nie czyta jego treści.\n\n`Path` jest niezmienny, tak jak `String`. Metody nie poprawiają go, tylko zwracają nowy obiekt, więc wynik trzeba zapisać.' },
    { naglowek: 'Path jako instrukcja nawigacji GPS, nie sam adres', nowyNaglowek: 'Trasa na mapie', tekst: '`Path` jest jak trasa zapisana na kartce: miasto, ulica, numer. Możesz dopisać kolejny odcinek albo wykreślić zbędne kółko, nie wychodząc z domu. W drogę rusza dopiero `Files`.' },
    { naglowek: 'Tworzenie Path: dwa równoważne sposoby', nowyNaglowek: 'Jak utworzyć Path', tekst: 'Zawsze przez metodę, bo `Path` to interfejs i `new Path(...)` się nie skompiluje.', kod: `Path.of("dane", "maj.txt")    // Java 11 i nowsze
Path.of("dane/maj.txt")       // to samo
Paths.get("dane", "maj.txt")  // starszy zapis, też działa` },
    { naglowek: 'Ścieżki względne vs bezwzględne', nowyNaglowek: 'Skąd liczymy drogę?', tekst: 'Ścieżka bezwzględna mówi wszystko od początku dysku. Względna zaczyna się od katalogu, z którego uruchomiono program.', kod: `Path krotka = Path.of("dane/maj.txt");
System.out.println(krotka.isAbsolute());     // false
System.out.println(krotka.toAbsolutePath()); // np. C:\\projekt\\dane\\maj.txt` },
    { naglowek: 'Praktyczny przypadek: składanie ścieżek konfiguracji projektu', nowyNaglowek: 'Praktyka: łączenie przez resolve()', tekst: '`resolve()` dopisuje następny element, a `resolveSibling()` podmienia ostatni.', kod: `Path projekt = Path.of("projekt");
Path plik = projekt.resolve("src").resolve("Main.java");
System.out.println(plik);                              // projekt/src/Main.java
System.out.println(plik.resolveSibling("Test.java"));  // projekt/src/Test.java
// na Windows zobaczysz \\ zamiast /` },
    { naglowek: 'Co dzieje się przy resolve() ze ścieżką bezwzględną', nowyNaglowek: 'resolve() czasem niczego nie dokleja', tekst: '1. `baza.resolve("a.txt")` zwraca bazę z dopisanym `a.txt`.\n2. `baza.resolve("C:/inne/a.txt")` zwraca samo `C:/inne/a.txt`. Pełna ścieżka wygrywa, a baza znika.\n3. `baza.resolve("../a.txt")` wychodzi z bazy piętro wyżej.\n\nJeśli nazwa pochodzi od użytkownika, dwa ostatnie przypadki są groźne. Ktoś może w ten sposób sięgnąć po cudzy plik.', grafika: { plik: 'resolve', svg: ['warstwy', {
      title: 'Path.of("C:/app").resolve(...)',
      alt: 'Zwykła nazwa jest dopisana, pełna ścieżka zastępuje bazę, dwie kropki wychodzą wyżej.',
      rows: [{ name: '"a.txt"', desc: 'dopisuje', tag: 'C:/app/a.txt', tone: 'ok' }, { name: '"C:/inne/a.txt"', desc: 'baza znika', tag: 'C:/inne/a.txt', tone: 'no' }, { name: '"../a.txt"', desc: 'po normalize() wychodzi z app', tag: 'C:/a.txt', tone: 'no' }],
      note: 'Nazwę od użytkownika trzeba po połączeniu sprawdzić.' }] } },
    { naglowek: 'normalize() i relativize() nie dotykają dysku', nowyNaglowek: 'normalize() i relativize()', tekst: 'Kropka oznacza „ten katalog”, a dwie kropki „katalog wyżej”.\n\n`normalize()` usuwa te zbędne kroki: z `a/./b/../c` robi `a/c`. Pracuje na samym napisie.\n\n`a.relativize(b)` odpowiada na pytanie: jak dojść z `a` do `b`? Obie ścieżki muszą być względne albo obie bezwzględne, inaczej poleci `IllegalArgumentException`.', grafika: { plik: 'relativize', svg: ['przeplyw', {
      title: 'Z site/blog do site/img/kot.png',
      alt: 'Dwie kropki wychodzą z blog do site, potem img, potem kot.png.',
      steps: [{ code: 'site/blog', lines: ['tu', 'zaczynasz'], tone: 'net' }, { code: '..', lines: ['wyżej,', 'do site'], tone: 'host' }, { code: 'img', lines: ['w dół,', 'do img'], tone: 'ok' }, { code: 'kot.png', lines: ['cel'], tone: 'ok' }],
      note: 'Path.of("site/blog").relativize(Path.of("site/img/kot.png")) daje ../img/kot.png' }] } },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Wszędzie, gdzie używasz `Files`: każda jego metoda przyjmuje `Path`.\n- Składanie ścieżek do ustawień, raportów i zdjęć.\n- Pliki wysyłane na serwer, gdzie trzeba pilnować katalogu.\n- Linki między stronami w wygenerowanym HTML.' },
    { naglowek: 'Pułapka: ręczne sklejanie ścieżek Stringami zamiast Path.of()', nowyNaglowek: 'Pułapka: endsWith(".txt")', tekst: '`Path` porównuje całe elementy, a nie litery. `Path.of("dane/a.txt").endsWith(".txt")` daje więc `false`, bo ostatni element nazywa się `a.txt`, a nie `.txt`.\n\nTo samo robi `startsWith()`: `dane2/a.txt` nie zaczyna się od `dane`. Tu akurat jest to zaleta.' },
    { naglowek: 'Ręczne sklejanie ścieżki separatorem na sztywno', nowyNaglowek: 'Sklejanie napisów', tekst: 'Łatwo zgubić ukośnik, a `\\` nie działa na Linuksie. Zwykły `/` Windows w Javie rozumie.', kod: `String katalog = "dane";
Path a = Path.of(katalog + "maj.txt");     // danemaj.txt, zgubiony ukośnik
Path b = Path.of(katalog + "\\\\maj.txt");  // na Linuksie jeden plik o dziwnej nazwie` },
    { naglowek: 'Naprawa: Path.of() z osobnymi segmentami', nowyNaglowek: 'Naprawa: osobne elementy', tekst: 'Java sama wstawi właściwy ukośnik. Końcówkę sprawdzaj na zwykłym napisie.', kod: `Path plik = Path.of("dane", "maj.txt");
String nazwa = plik.getFileName().toString();
System.out.println(nazwa.endsWith(".txt")); // true` },
    { naglowek: 'Kiedy Path, a kiedy File', nowyNaglowek: 'Path czy File?', tekst: '- Nowy kod: `Path` razem z `Files`.\n- Biblioteka chce `File`: podaj `path.toFile()`.\n- Dostałeś `File`: zamień go od razu przez `file.toPath()`.' },
    { naglowek: 'Katalog metod: Path i Paths', nowyNaglowek: 'Najważniejsze metody', tekst: 'Łączenie i skracanie:\n- `resolve(x)`: dopisz element,\n- `resolveSibling(x)`: podmień ostatni,\n- `normalize()`: usuń `.` i `..`,\n- `relativize(b)`: droga do `b`,\n- `toAbsolutePath()`: pełna ścieżka.\n\nCzęści:\n- `getFileName()`: ostatni element,\n- `getParent()`: wszystko przed nim albo `null`,\n- `getRoot()`: początek dysku albo `null`,\n- `getNameCount()`, `getName(i)`, `subpath(od, do)`.\n\nPytania:\n- `startsWith()`, `endsWith()`: po całych elementach,\n- `isAbsolute()`.\n\nJedyna metoda z tej grupy, która zagląda na dysk, to `toRealPath()`. Dla brakującego pliku rzuca wyjątek.', kod: `Path plik = Path.of("projekt/src/Main.java");
System.out.println(plik.getFileName());  // Main.java
System.out.println(plik.getParent());    // projekt/src
System.out.println(plik.getNameCount()); // 3
for (Path element : plik) System.out.println(element); // projekt, src, Main.java` },
    { naglowek: 'Podsumowanie', tekst: '`Path` to lista nazw, niezależna od dysku. Łącz przez `resolve()`, skracaj przez `normalize()`, a drogę między plikami licz przez `relativize()`. Każda metoda zwraca nowy obiekt. Pełna ścieżka w `resolve()` kasuje bazę, więc nazwę od użytkownika sprawdź przez `normalize()` i `startsWith()`.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Utwórz ścieżkę dane/raporty/maj.txt trzema sposobami: z osobnych nazw, z jednego napisu i przez Paths.get(). Sprawdź, czy są równe.', hint: 'Path porównuje się przez equals(), a nie ==.', solution: imp(P, 'nio.file.Paths') + `public static void main(String[] args) {
    Path a = Path.of("dane", "raporty", "maj.txt");
    Path b = Path.of("dane/raporty/maj.txt");
    Path c = Paths.get("dane", "raporty/maj.txt");
    System.out.println(a);           // na Windows z \\, na Linuksie z /
    System.out.println(a.equals(b)); // true
    System.out.println(b.equals(c)); // true
}` },
    2: { prompt: 'Sprawdź isAbsolute() dla „dane/a.txt” i dla katalogu domowego użytkownika. Wypisz pełną ścieżkę do dane/a.txt.', hint: 'Katalog domowy: System.getProperty("user.home").', solution: imp(P) + `public static void main(String[] args) {
    Path file = Path.of("dane/a.txt");
    Path home = Path.of(System.getProperty("user.home"));
    System.out.println(file.isAbsolute());     // false
    System.out.println(home.isAbsolute());     // true
    System.out.println(file.toAbsolutePath()); // katalog programu + dane/a.txt
    System.out.println(file.isAbsolute());     // nadal false, obiekt się nie zmienił
}` },
    3: { prompt: 'Do ścieżki projekt/src dopisz „main/Main.java”, a potem to samo zrób w dwóch krokach. Sprawdź, czy wynik jest taki sam.', hint: 'resolve() przyjmie też kilka elementów w jednym napisie.', solution: imp(P) + `public static void main(String[] args) {
    Path base = Path.of("projekt/src");
    Path once = base.resolve("main/Main.java");
    Path twice = base.resolve("main").resolve("Main.java");
    System.out.println(once);               // projekt/src/main/Main.java
    System.out.println(once.equals(twice)); // true
    System.out.println(base);               // projekt/src, bez zmian
}` },
    4: { prompt: 'Wywołaj resolve() na ścieżce projekt z pełną ścieżką jako argumentem. Pokaż, że baza zniknęła.', hint: 'Pełną ścieżkę zdobędziesz przez toAbsolutePath(). Zadziała na każdym systemie.', solution: imp(P) + `public static void main(String[] args) {
    Path base = Path.of("projekt");
    Path full = Path.of("inne/a.txt").toAbsolutePath();
    Path result = base.resolve(full);
    System.out.println(result);
    System.out.println(result.equals(full));     // true
    System.out.println(result.startsWith(base)); // false, po bazie nie ma śladu
}` },
    5: { prompt: 'Dla projekt/src/Main.java podaj ścieżkę do Test.java w tym samym katalogu. Porównaj resolve() i resolveSibling().', hint: 'resolve() dopisałoby Test.java pod plikiem Main.java.', solution: imp(P) + `public static void main(String[] args) {
    Path file = Path.of("projekt/src/Main.java");
    System.out.println(file.resolveSibling("Test.java")); // projekt/src/Test.java
    System.out.println(file.resolve("Test.java"));        // projekt/src/Main.java/Test.java, bez sensu
}` },
    6: { prompt: 'Uprość „a/./b/../c”, „a/b/../../d” i „../x/../y”. Co zostaje w ostatniej?', hint: 'Dwóch kropek na samym początku nie ma z czym skrócić.', solution: imp(P) + `public static void main(String[] args) {
    for (String text : new String[]{"a/./b/../c", "a/b/../../d", "../x/../y"}) {
        System.out.println(text + " = " + Path.of(text).normalize());
    }
    // a/c, d, ../y
}` },
    7: { prompt: 'Policz drogę z projekt/src/test do projekt/zasoby/dane.csv i drogę powrotną.', hint: 'a.relativize(b) i b.relativize(a) to dwie różne ścieżki.', solution: imp(P) + `public static void main(String[] args) {
    Path from = Path.of("projekt/src/test");
    Path to = Path.of("projekt/zasoby/dane.csv");
    System.out.println(from.relativize(to)); // ../../zasoby/dane.csv
    System.out.println(to.relativize(from)); // ../../src/test
}` },
    8: { prompt: 'Dla pełnej ścieżki do dane/a.txt wypisz nazwę, katalog i początek dysku. Zrób to też dla krótkiej ścieżki.', hint: 'getRoot() dla krótkiej ścieżki da null.', solution: imp(P) + `public static void main(String[] args) {
    Path relative = Path.of("dane/a.txt");
    for (Path p : new Path[]{relative, relative.toAbsolutePath()}) {
        System.out.println(p.getFileName()); // a.txt
        System.out.println(p.getParent());   // dane, a potem pełna ścieżka
        System.out.println(p.getRoot());     // null, a potem np. C:\\ albo /
    }
}` },
    9: { prompt: 'Napisz parentOf(Path), która zwraca katalog, a dla ścieżki bez katalogu „.”. Sprawdź dla „a.txt” i „dane/a.txt”.', hint: 'getParent() dla „a.txt” zwraca null.', solution: imp(P) + `static Path parentOf(Path file) {
    Path parent = file.getParent();
    return parent == null ? Path.of(".") : parent;
}

public static void main(String[] args) {
    System.out.println(parentOf(Path.of("a.txt")));      // .
    System.out.println(parentOf(Path.of("dane/a.txt"))); // dane
}` },
    10: { prompt: 'Wypisz elementy ścieżki projekt/src/main/app.properties z numerami od 0. Zrób to dla ścieżki pełnej i sprawdź, czy jest na liście początek dysku.', hint: 'Pętla for po Path pomija getRoot().', solution: imp(P) + `public static void main(String[] args) {
    Path file = Path.of("projekt/src/main/app.properties");
    int i = 0;
    for (Path element : file) System.out.println(i++ + ": " + element);

    Path full = file.toAbsolutePath();
    boolean hasRoot = false;
    for (Path element : full) hasRoot |= element.equals(full.getRoot());
    System.out.println(hasRoot); // false
}` },
    11: { prompt: 'Dla a/b/c/d.txt wypisz liczbę elementów, pierwszy, ostatni przez getName() i środek b/c. Co się stanie przy getName(4)?', hint: 'Numeracja od 0. W subpath() drugi numer już nie wchodzi do wyniku.', solution: imp(P) + `public static void main(String[] args) {
    Path path = Path.of("a/b/c/d.txt");
    int count = path.getNameCount();
    System.out.println(count);                     // 4
    System.out.println(path.getName(0));           // a
    System.out.println(path.getName(count - 1));   // d.txt
    System.out.println(path.subpath(1, 3));        // b/c
    try {
        path.getName(4);
    } catch (IllegalArgumentException e) {
        System.out.println("nie ma elementu 4");
    }
}` },
    12: { prompt: 'Z tablicy {"a", "b", "plik.txt"} zbuduj ścieżkę zaczynającą się od „dane”: raz w pętli z resolve(), a raz jednym Path.of().', hint: 'Path.of(pierwszy, reszta...) przyjmie tablicę. W pętli zapisuj wynik do zmiennej.', solution: imp(P) + `public static void main(String[] args) {
    String[] parts = {"a", "b", "plik.txt"};
    Path loop = Path.of("dane");
    for (String part : parts) loop = loop.resolve(part);
    Path once = Path.of("dane", parts);
    System.out.println(loop);              // dane/a/b/plik.txt
    System.out.println(loop.equals(once)); // true
}` },
    13: { prompt: 'Sprawdź equals() dla „a/b/../c” i „a/c” przed i po normalize(). Ile elementów będzie w zbiorze Set z obu ścieżek w każdym przypadku?', hint: 'equals() porównuje zapis, a nie miejsce na dysku.', solution: imp(P, 'util.HashSet', 'util.List', 'util.Set') + `public static void main(String[] args) {
    List<Path> paths = List.of(Path.of("a/b/../c"), Path.of("a/c"));
    System.out.println(paths.get(0).equals(paths.get(1)));             // false
    System.out.println(paths.get(0).normalize().equals(paths.get(1))); // true
    System.out.println(new HashSet<>(paths).size()); // 2
    Set<Path> clean = new HashSet<>();
    for (Path p : paths) clean.add(p.normalize());
    System.out.println(clean.size()); // 1
}` },
    14: { prompt: 'Sprawdź na dwóch ścieżkach, że a.resolve(a.relativize(b)).normalize() daje z powrotem b.', hint: 'Bez normalize() w wyniku zostaną dwie kropki.', solution: imp(P) + `public static void main(String[] args) {
    Path a = Path.of("projekt/src"), b = Path.of("projekt/zasoby/a.txt");
    Path way = a.relativize(b);
    Path back = a.resolve(way);
    System.out.println(way);                          // ../zasoby/a.txt
    System.out.println(back);                         // projekt/src/../zasoby/a.txt
    System.out.println(back.equals(b));               // false
    System.out.println(back.normalize().equals(b));   // true
}` },
    15: { prompt: 'Napisz extension(Path) zwracającą rozszerzenie małymi literami albo pusty napis. Sprawdź: dane/raport.PDF, a.tar.gz, README, .gitignore, v1.2/opis.', hint: 'Bierz tylko getFileName(). Kropka w nazwie katalogu nie ma znaczenia.', solution: imp(P) + `static String extension(Path file) {
    String name = file.getFileName().toString();
    int dot = name.lastIndexOf('.');
    return dot > 0 ? name.substring(dot + 1).toLowerCase() : "";
}

public static void main(String[] args) {
    for (String text : new String[]{"dane/raport.PDF", "a.tar.gz", "README", ".gitignore", "v1.2/opis"}) {
        System.out.println(text + " [" + extension(Path.of(text)) + "]"); // pdf, gz, puste, puste, puste
    }
}` },
    16: { prompt: 'Napisz withExtension(Path, String): dane/raport.txt i „csv” ma dać dane/raport.csv. Dla pliku bez rozszerzenia dopisz je.', hint: 'Zbuduj nową nazwę jako napis i podaj ją do resolveSibling().', solution: imp(P) + `static Path withExtension(Path file, String extension) {
    String name = file.getFileName().toString();
    int dot = name.lastIndexOf('.');
    String base = dot > 0 ? name.substring(0, dot) : name;
    return file.resolveSibling(base + "." + extension);
}

public static void main(String[] args) {
    System.out.println(withExtension(Path.of("dane/raport.txt"), "csv")); // dane/raport.csv
    System.out.println(withExtension(Path.of("dane/raport"), "csv"));     // dane/raport.csv
    System.out.println(withExtension(Path.of("a.b.txt"), "csv"));         // a.b.csv
}` },
    17: { prompt: 'Napisz common(a, b), która zwraca wspólny początek dwóch ścieżek, np. projekt/src dla projekt/src/main/A.java i projekt/src/test/B.java. Gdy nic nie jest wspólne, zwróć null.', hint: 'Policz równe elementy od początku i użyj subpath(0, n).', solution: imp(P) + `static Path common(Path a, Path b) {
    int limit = Math.min(a.getNameCount(), b.getNameCount());
    int n = 0;
    while (n < limit && a.getName(n).equals(b.getName(n))) n++;
    return n == 0 ? null : a.subpath(0, n);
}

public static void main(String[] args) {
    System.out.println(common(Path.of("projekt/src/main/A.java"), Path.of("projekt/src/test/B.java"))); // projekt/src
    System.out.println(common(Path.of("a/b"), Path.of("x/b"))); // null
}` },
    18: { prompt: 'Posortuj ścieżki od najpłytszej do najgłębszej: a/b/c/d, x, m/n, y. Wypisz obok liczbę elementów.', hint: 'Comparator.comparingInt(Path::getNameCount).', solution: imp(P, 'util.Comparator', 'util.List') + `public static void main(String[] args) {
    List<Path> paths = List.of(Path.of("a/b/c/d"), Path.of("x"), Path.of("m/n"), Path.of("y"));
    paths.stream()
        .sorted(Comparator.comparingInt(Path::getNameCount))
        .forEach(p -> System.out.println(p.getNameCount() + " " + p)); // x, y, m/n, a/b/c/d
}` },
    19: { prompt: 'Napisz describe(String), która zwraca „pełna”, „względna” albo „niepoprawna”. Sprawdź „dane/a.txt”, ścieżkę domową i napis ze znakiem \\0.', hint: 'Path.of() dla niedozwolonych znaków rzuca InvalidPathException. Na Windows zakazane są też * i ?.', solution: imp(P, 'nio.file.InvalidPathException') + `static String describe(String text) {
    try {
        return Path.of(text).isAbsolute() ? "pełna" : "względna";
    } catch (InvalidPathException e) {
        return "niepoprawna";
    }
}

public static void main(String[] args) {
    System.out.println(describe("dane/a.txt"));                    // względna
    System.out.println(describe(System.getProperty("user.home"))); // pełna
    System.out.println(describe("a\\0b"));                          // niepoprawna
    System.out.println(describe("raport?.txt")); // Windows: niepoprawna, Linux: względna
}` },
    20: { prompt: 'Strona site/blog/post.html ma wczytać site/css/style.css. Policz link, zawsze z ukośnikami /. Porównaj z wynikiem bez getParent().', hint: 'Link liczy się od katalogu strony. Na Windows zamień \\ na /.', solution: imp(P) + `static String link(Path from, Path to) {
    return from.getParent().relativize(to).toString().replace('\\\\', '/');
}

public static void main(String[] args) {
    Path page = Path.of("site/blog/post.html"), style = Path.of("site/css/style.css");
    System.out.println(link(page, style));      // ../css/style.css
    System.out.println(page.relativize(style)); // ../../css/style.css, o jeden poziom za daleko
}` },
    21: { prompt: 'Masz listę ścieżek plików: projekt/src/A.java, projekt/src/B.java, projekt/README. Wypisz drzewo z wcięciami, także katalogi, każdy raz.', hint: 'Dla każdego pliku dodaj do TreeSet wszystkie jego początki: subpath(0, i).', solution: imp(P, 'util.List', 'util.Set', 'util.TreeSet') + `public static void main(String[] args) {
    List<Path> files = List.of(Path.of("projekt/src/A.java"), Path.of("projekt/src/B.java"), Path.of("projekt/README"));
    Set<Path> all = new TreeSet<>();
    for (Path file : files) {
        for (int i = 1; i <= file.getNameCount(); i++) all.add(file.subpath(0, i));
    }
    for (Path p : all) {
        System.out.println("  ".repeat(p.getNameCount() - 1) + p.getFileName());
    }
    // projekt, README, src, A.java, B.java
}` },
    22: { prompt: 'Napisz clean(String), która zwraca pełną ścieżkę bez zbędnych kropek. Sprawdź, że „./dane/../dane/a.txt” i „dane/a.txt” dają to samo.', hint: 'Najpierw toAbsolutePath(), potem normalize(). Wtedy skrócą się też dwie kropki z początku.', solution: imp(P) + `static Path clean(String text) {
    return Path.of(text).toAbsolutePath().normalize();
}

public static void main(String[] args) {
    System.out.println(clean("./dane/../dane/a.txt"));
    System.out.println(clean("./dane/../dane/a.txt").equals(clean("dane/a.txt"))); // true
    // w odwrotnej kolejności „../a” zostawiłoby kropki w środku pełnej ścieżki:
    System.out.println(Path.of("../a").normalize().toAbsolutePath()); // ...\\..\\a
    System.out.println(clean("../a"));
}` },
    23: { prompt: 'Mapa zawiera strony: start, post i kontakt w różnych katalogach. Napisz link(z, do) między dowolnymi dwiema. Dla nieznanej nazwy rzuć wyjątek.', hint: 'Strona w głównym katalogu nie może mieć getParent() równego null, więc trzymaj wszystkie pod „site”.', solution: imp(P, 'util.Map') + `static final Map<String, Path> PAGES = Map.of(
    "start", Path.of("site/index.html"),
    "post", Path.of("site/blog/2026/post.html"),
    "kontakt", Path.of("site/firma/kontakt.html"));

static Path page(String name) {
    Path page = PAGES.get(name);
    if (page == null) throw new IllegalArgumentException("nie ma strony " + name);
    return page;
}

static String link(String from, String to) {
    return page(from).getParent().relativize(page(to)).toString().replace('\\\\', '/');
}

public static void main(String[] args) {
    System.out.println(link("start", "post"));   // blog/2026/post.html
    System.out.println(link("post", "kontakt")); // ../../firma/kontakt.html
    System.out.println(link("post", "start"));   // ../../index.html
}` },
    24: { prompt: 'Napisz safeResolve(baza, nazwa), która nie pozwoli wyjść z katalogu. Sprawdź: „a.txt”, „sub/../a.txt”, „../haslo.txt”, „../dane2/a.txt” i pełną ścieżkę.', hint: 'normalize(), a potem startsWith() z klasy Path. Porównanie napisów przepuściłoby dane2.', solution: imp(P) + `static Path safeResolve(Path base, String name) {
    Path root = base.toAbsolutePath().normalize();
    Path result = root.resolve(name).normalize();
    if (!result.startsWith(root)) throw new SecurityException("poza katalogiem: " + name);
    return result;
}

public static void main(String[] args) {
    Path base = Path.of("dane");
    String full = Path.of("inne.txt").toAbsolutePath().toString();
    for (String name : new String[]{"a.txt", "sub/../a.txt", "../haslo.txt", "../dane2/a.txt", full}) {
        try {
            System.out.println("dobrze: " + safeResolve(base, name).getFileName()); // dwa pierwsze
        } catch (SecurityException e) {
            System.out.println("odmowa");                                           // trzy ostatnie
        }
    }
}` },
    25: { prompt: 'Posortuj ścieżki b/c, a, a/b, b najpierw według głębokości, a przy remisie alfabetycznie.', hint: 'comparingInt(Path::getNameCount).thenComparing(Comparator.naturalOrder()).', solution: imp(P, 'util.ArrayList', 'util.Comparator', 'util.List') + `public static void main(String[] args) {
    List<Path> paths = new ArrayList<>(List.of(Path.of("b/c"), Path.of("a"), Path.of("a/b"), Path.of("b")));
    paths.sort(Comparator.comparingInt(Path::getNameCount).thenComparing(Comparator.naturalOrder()));
    System.out.println(paths); // a, b, a/b, b/c
}` },
    26: { prompt: 'Zamień sklep/buty/zimowe na napis „sklep > buty > zimowe”.', hint: 'StringJoiner(" > ") i pętla po elementach.', solution: imp(P, 'util.StringJoiner') + `public static void main(String[] args) {
    StringJoiner joiner = new StringJoiner(" > ");
    for (Path element : Path.of("sklep/buty/zimowe")) joiner.add(element.toString());
    System.out.println(joiner); // sklep > buty > zimowe
}` },
    27: { prompt: 'Napisz relative(a, b): gdy drogi nie da się policzyć, ma zwrócić samo b. Sprawdź dwie krótkie ścieżki oraz krótką i pełną.', hint: 'relativize() rzuca IllegalArgumentException dla pary krótka i pełna, a na Windows także dla różnych dysków.', solution: imp(P) + `static Path relative(Path a, Path b) {
    try {
        return a.relativize(b);
    } catch (IllegalArgumentException e) {
        return b;
    }
}

public static void main(String[] args) {
    Path full = Path.of("x").toAbsolutePath();
    System.out.println(relative(Path.of("a/b"), Path.of("a/c")));           // ../c
    System.out.println(relative(Path.of("a/b"), full).equals(full));        // true
}` },
    28: { prompt: 'Napisz matches(wzór, ścieżka), gdzie * pasuje do jednego dowolnego elementu. Wzór „api/*/zdjecia” ma pasować do „api/42/zdjecia”, a nie do „api/zdjecia”.', hint: 'Wzór trzymaj jako napis i podziel przez split("/"), bo na Windows Path.of("*") rzuca wyjątek.', solution: imp(P) + `static boolean matches(String pattern, Path path) {
    String[] parts = pattern.split("/");
    if (parts.length != path.getNameCount()) return false;
    for (int i = 0; i < parts.length; i++) {
        if (!parts[i].equals("*") && !parts[i].equals(path.getName(i).toString())) return false;
    }
    return true;
}

public static void main(String[] args) {
    System.out.println(matches("api/*/zdjecia", Path.of("api/42/zdjecia"))); // true
    System.out.println(matches("api/*/zdjecia", Path.of("api/42/opis")));    // false
    System.out.println(matches("api/*/zdjecia", Path.of("api/zdjecia")));    // false
}` },
    29: { prompt: 'Napisz firstRepeated(Path), która zwraca pierwszą powtórzoną nazwę w ścieżce albo pusty Optional. Sprawdź a/b/a/c i a/b/c.', hint: 'Set.add() zwraca false, gdy element już był.', solution: imp(P, 'util.HashSet', 'util.Optional', 'util.Set') + `static Optional<Path> firstRepeated(Path path) {
    Set<Path> seen = new HashSet<>();
    for (Path element : path) {
        if (!seen.add(element)) return Optional.of(element);
    }
    return Optional.empty();
}

public static void main(String[] args) {
    System.out.println(firstRepeated(Path.of("a/b/a/c"))); // Optional[a]
    System.out.println(firstRepeated(Path.of("a/b/c")));   // Optional.empty
}` },
    30: { prompt: 'Napisz klasę Shell, która pamięta bieżący katalog i ma metody cd(napis) oraz pwd(). Obsłuż „..”, „.” i kilka elementów naraz. Nie wychodź ponad katalog główny „dom”.', hint: 'Nowy katalog to current.resolve(cel).normalize(). Sprawdź startsWith(root).', solution: imp(P) + `static class Shell {
    private final Path root = Path.of("dom");
    private Path current = root;

    void cd(String target) {
        Path next = current.resolve(target).normalize();
        if (next.startsWith(root)) current = next;
        else System.out.println("nie można wyjść z " + root);
    }

    String pwd() {
        return current.toString().replace('\\\\', '/');
    }
}

public static void main(String[] args) {
    Shell shell = new Shell();
    shell.cd("ala/zdjecia");
    System.out.println(shell.pwd()); // dom/ala/zdjecia
    shell.cd("../muzyka/./rock");
    System.out.println(shell.pwd()); // dom/ala/muzyka/rock
    shell.cd("../../../..");          // nie można wyjść z dom
    System.out.println(shell.pwd()); // dom/ala/muzyka/rock
}` },
  },
  quiz: {
    1: Q('B', 'Co przechowuje obiekt Path?', ['Treść pliku', 'Ścieżkę złożoną z nazw', 'Otwarty plik', 'Listę plików w katalogu'], 'Nie zagląda na dysk. Treść odczytasz przez Files.readString(path).'),
    2: Q('B', 'Path.of("a.txt") nie kompiluje się na Javie 8. Co wpisać?', ['new Path("a.txt")', 'Paths.get("a.txt")', 'Path.get("a.txt")', 'File.of("a.txt")'], 'Path.of() pojawiło się w Javie 11. Oba zapisy dają ten sam wynik.'),
    3: Q('C', 'Widzisz w starym projekcie Paths.get(). Co z tym zrobić?', ['Usunąć, bo nie działa', 'Zamienić na new Path()', 'Może zostać, działa jak Path.of()', 'Zamienić na File'], 'Od Javy 11 wywołuje po prostu Path.of().'),
    4: Q('A', 'Path.of("a", "b") i Path.of("a/b"). Czy są równe?', ['Tak', 'Nie, pierwsza ma dwa elementy', 'Nie, brakuje ukośnika', 'Tylko na Linuksie'], 'Java dzieli napis na ukośnikach, więc obie mają elementy a i b.'),
    5: Q('D', 'Path.of("nie_ma.txt"), a takiego pliku nie ma. Co się stanie?', ['Poleci NoSuchFileException', 'Dostaniesz null', 'Plik powstanie', 'Dostaniesz zwykły Path'], 'Wyjątek może polecieć dopiero przy odczycie przez Files.'),
    6: Q('D', 'for (Path p : Path.of("a/b/c")). Co przejdzie pętla?', ['Pliki w katalogu c', 'Litery ścieżki', 'Tylko c', 'Elementy a, b i c'], 'Pliki z katalogu da dopiero Files.list().'),
    7: Q('B', 'new Path("a.txt") się nie kompiluje. Czemu?', ['Brakuje throws', 'Path to interfejs', 'Nazwa jest za krótka', 'Plik nie istnieje'], 'Interfejsu nie da się utworzyć przez new. Gotowy obiekt daje Path.of().'),
    8: Q('A', 'Co wypisze:', ['true false', 'true true', 'false false', 'false true'], 'Podwójny ukośnik jest pomijany. Path i String to różne typy, więc nigdy nie są równe.', M('', 'Path p = Path.of("a//b");\nSystem.out.println(p.equals(Path.of("a/b")) + " " + p.equals("a/b"));')),
    9: Q('A', 'Path.of("dane", czesci), gdzie czesci to String[]. Czy to zadziała?', ['Tak, połączy wszystkie nazwy', 'Nie, potrzebna jest pętla', 'Nie, tablica musi mieć 2 elementy', 'Tak, ale weźmie tylko pierwszą'], 'Drugi parametr to String..., więc przyjmie i tablicę, i listę argumentów.'),
    10: Q('A', 'Co wypisze:', ['1', '2', 'wyjątek', '0'], 'resolve() zwróciło nowy Path, którego nikt nie zapisał. Zmienna p nadal ma jeden element.', M('', 'Path p = Path.of("dane");\np.resolve("a.txt");\nSystem.out.println(p.getNameCount());')),
    11: Q('C', 'Która ścieżka zależy od miejsca, z którego uruchomiono program?', ['C:/dane/a.txt', '/home/ala/a.txt', 'dane/a.txt', 'Żadna'], 'Jest względna. Pozostałe mówią wszystko od początku dysku.'),
    12: Q('B', 'Program działa w IDE, a z innego katalogu nie widzi dane/a.txt. Czemu?', ['Plik się przeniósł', 'Droga liczona jest z innego miejsca', 'Path pamięta IDE', 'Trzeba użyć File'], 'Wypisz toAbsolutePath() i zobacz, gdzie naprawdę szuka.'),
    13: Q('D', 'Co robi toAbsolutePath()?', ['Sprawdza, czy plik istnieje', 'Kopiuje plik na dysk C', 'Usuwa kropki', 'Dopisuje z przodu katalog programu'], 'Kropek nie usuwa, od tego jest normalize().'),
    14: Q('A', 'toAbsolutePath() na ścieżce, która już jest pełna. Co wyjdzie?', ['Ta sama ścieżka', 'Podwójna ścieżka', 'wyjątek', 'null'], 'Nie ma czego dopisać, więc można wywołać ją bez sprawdzania.'),
    15: Q('C', 'Jak sprawdzić, z jakiego katalogu działa program?', ['Path.of("/")', 'Path.of("C:")', 'Path.of("").toAbsolutePath()', 'Path.root()'], 'Pusta ścieżka oznacza bieżący katalog. To samo daje System.getProperty("user.dir").'),
    16: Q('B', 'getRoot() dla dane/a.txt. Co zwróci?', ['dane', 'null', '/', 'C:\\'], 'Krótka ścieżka nie zna początku dysku. Uważaj na wywołanie metody na tym wyniku.'),
    17: Q('B', 'Windows, C:/dane/a.txt. Co da getRoot()?', ['C:/dane', 'C:\\', 'dane', 'null'], 'To litera dysku z ukośnikiem. Na Linuksie początkiem jest samo /.'),
    18: Q('C', 'a/../b i b wskazują ten sam plik. Co da equals()?', ['true', 'wyjątek', 'false', 'Zależy od pliku'], 'Porównywane są elementy, a tych jest trzy i jeden. Najpierw wywołaj normalize().'),
    19: Q('C', 'isAbsolute() zwróciło true. Co wiesz o pliku?', ['Istnieje', 'Można go czytać', 'Nic, znasz tylko rodzaj ścieżki', 'Leży na dysku C'], 'O istnienie zapytaj Files.exists(path).'),
    20: Q('A', 'Serwer z Linuksem. Która ścieżka jest pełna?', ['/var/log/app.log', 'C:/log/app.log', 'var/log/app.log', './log/app.log'], 'Zaczyna się od /. C:/log to na Linuksie zwykły katalog o nazwie „C:”.'),
    21: Q('B', 'Masz katalog dane i nazwę a.txt. Jak połączyć je w jedną ścieżkę?', ['katalog + "a.txt"', 'katalog.resolve("a.txt")', 'katalog.add("a.txt")', 'katalog.relativize("a.txt")'], 'Plus zrobi z tego String i to bez ukośnika.'),
    22: Q('B', 'baza.resolve(x), a x to pełna ścieżka. Co wyjdzie?', ['baza i x sklejone', 'Samo x', 'Sama baza', 'wyjątek'], 'Działa to jak polecenie cd z pełną ścieżką: poprzednie miejsce nie ma znaczenia.'),
    23: Q('D', 'Masz dane/maj.txt i potrzebujesz dane/lipiec.txt. Co jest najkrótsze?', ['resolve("lipiec.txt")', 'relativize("lipiec.txt")', 'normalize()', 'resolveSibling("lipiec.txt")'], 'sibling to po angielsku rodzeństwo, czyli plik obok.'),
    24: Q('B', 'Co wypisze:', ['a/b/x', 'a/x', 'x', 'a/b'], 'Podmieniony został tylko ostatni element, czyli b.', M('', 'Path p = Path.of("a/b").resolveSibling("x");\nSystem.out.println(p.toString().replace(\'\\\\\', \'/\'));')),
    25: Q('C', 'Z foto.png chcesz zrobić foto.jpg w tym samym katalogu. Co podać do resolveSibling()?', ['"jpg"', '".jpg"', '"foto.jpg"', '"foto"'], 'Metoda nie zna rozszerzeń. Podajesz całą nową nazwę. Sam plik się od tego nie zmieni.'),
    26: Q('C', 'p.resolve(Path.of("a")) i p.resolve("a"). Co je różni?', ['Drugie się nie kompiluje', 'Pierwsze sprawdza dysk', 'Nic w wyniku', 'Drugie zwraca String'], 'Metoda ma wersję dla Path i dla String. Obie zwracają Path.'),
    27: Q('A', 'Co wypisze:', ['3', '1', '4', 'wyjątek'], 'dane, a potem dwa elementy z napisu a/b.txt.', M('', 'System.out.println(Path.of("dane").resolve("a/b.txt").getNameCount());')),
    28: Q('A', 'p.normalize(); a p nadal zawiera kropki. Czemu?', ['Wynik trzeba zapisać', 'normalize() działa po chwili', 'Kropek nie da się usunąć', 'Plik nie istnieje'], 'Path jest niezmienny jak String. Napisz p = p.normalize().'),
    29: Q('D', 'log.resolve("a.txt"), a log to dane/log.txt. Co wyjdzie?', ['dane/a.txt', 'a.txt', 'wyjątek', 'dane/log.txt/a.txt'], 'Path nie wie, że log.txt to plik. Do sąsiedniego pliku służy resolveSibling().'),
    30: Q('D', 'Path.of("a.txt").resolveSibling("b.txt"). Co wyjdzie?', ['null', 'a.txt/b.txt', 'wyjątek', 'b.txt'], 'Nie ma katalogu, więc zostaje sama nowa nazwa. Metoda sama radzi sobie z brakiem rodzica.'),
    31: Q('C', 'Co znaczą dwie kropki w ścieżce?', ['Ten sam katalog', 'Dowolny katalog', 'Katalog wyżej', 'Ukryty plik'], 'Jedna kropka to „tutaj”. Plik ukryty na Linuksie ma kropkę przyklejoną do nazwy.'),
    32: Q('D', 'normalize() na ścieżce do pliku, którego nie ma. Co się stanie?', ['Poleci wyjątek', 'Dostaniesz null', 'Plik powstanie', 'Zadziała normalnie'], 'Metoda skraca sam zapis. Pliku szuka toRealPath() i to ona rzuciłaby wyjątek.'),
    33: Q('B', 'Co wypisze:', ['a/b/c', 'a/c', 'c', 'b/c'], 'Krok do b i krok z powrotem się znoszą.', M('', 'Path p = Path.of("a/b/../c").normalize();\nSystem.out.println(p.toString().replace(\'\\\\\', \'/\'));')),
    34: Q('B', 'Co da normalize() dla ../a?', ['a', '../a', 'pusta ścieżka', 'wyjątek'], 'Nie wiadomo, jaki katalog jest wyżej, więc dwie kropki zostają. Pomoże wcześniejsze toAbsolutePath().'),
    35: Q('B', 'Co oznacza a.relativize(b)?', ['Połącz a i b', 'Jak dojść z a do b', 'Jak dojść z b do a', 'Czy a i b są równe'], 'Kolejność ma znaczenie: zaczynasz od obiektu przed kropką.'),
    36: Q('C', 'Path.of("a").relativize(pełna ścieżka). Co się stanie?', ['Wyjdzie pełna ścieżka', 'Wyjdzie null', 'IllegalArgumentException', 'Wyjdzie ../a'], 'Nie wiadomo, gdzie leży a. Najpierw wywołaj toAbsolutePath() na obu.'),
    37: Q('D', 'Windows: droga z C:/a do D:/b. Co da relativize()?', ['../../D:/b', 'D:/b', 'null', 'wyjątek'], 'Między dyskami nie da się przejść dwiema kropkami. Użyj wtedy pełnej ścieżki.'),
    38: Q('B', 'Co wypisze:', ['c', '../c', 'a/c', '../../c'], 'Z a/b wychodzisz piętro wyżej do a, a stamtąd wchodzisz do c.', M('', 'Path p = Path.of("a/b").relativize(Path.of("a/c"));\nSystem.out.println(p.toString().replace(\'\\\\\', \'/\'));')),
    39: Q('C', 'Masz drogę d = a.relativize(b). Jak z a i d dostać b?', ['d.resolve(a)', 'a.relativize(d)', 'a.resolve(d).normalize()', 'a.equals(d)'], 'Idziesz z a wyliczoną drogą. normalize() usuwa dwie kropki ze środka.'),
    40: Q('B', 'a/x/a po normalize(). Co wyjdzie?', ['a/x', 'a/x/a', 'x/a', 'a'], 'Dwa katalogi mogą mieć tę samą nazwę. Usuwane są tylko kropki.'),
    41: Q('D', 'Potrzebujesz samej nazwy pliku ze ścieżki. Co wywołasz?', ['getRoot()', 'getParent()', 'toString()', 'getFileName()'], 'Zwraca Path. Jeśli potrzebujesz napisu, dopisz toString().'),
    42: Q('B', 'Path.of("a.txt").getParent().resolve("b.txt"). Co się stanie?', ['Wyjdzie b.txt', 'NullPointerException', 'Wyjdzie a.txt/b.txt', 'Wyjdzie ./b.txt'], 'getParent() zwróciło null, bo ścieżka ma jeden element. resolveSibling("b.txt") zadziała.'),
    43: Q('A', 'Co da getFileName() dla samego początku dysku, np. / ?', ['null', '/', 'pusty Path', 'wyjątek'], 'Nie ma żadnej nazwy. Program chodzący w górę po katalogach może się na tym potknąć.'),
    44: Q('B', 'Pętla po elementach C:/a/b. Czy pokaże C:\\?', ['Tak, na początku', 'Nie, tylko a i b', 'Tak, na końcu', 'Nie, pokaże tylko b'], 'Początek dysku nie liczy się jako nazwa. Masz go w getRoot().'),
    45: Q('C', 'Co da getNameCount() dla /home/ala/a.txt?', ['2', '4', '3', '1'], 'Nazwy to home, ala i a.txt. Ukośnik na początku się nie liczy.'),
    46: Q('D', 'Ścieżka to klienci/42/faktura.pdf. Jak wyjąć numer klienta?', ['getName(42)', 'getName(2)', 'getParent()', 'getName(1)'], 'Elementy numeruje się od 0. getParent() dałoby klienci/42.'),
    47: Q('C', 'Co wypisze:', ['a/b', 'b/c/d', 'b/c', 'a/b/c'], 'Od numeru 1 do 3, ale trójka już nie wchodzi. Tak samo działa substring().', M('', 'Path p = Path.of("a/b/c/d").subpath(1, 3);\nSystem.out.println(p.toString().replace(\'\\\\\', \'/\'));')),
    48: Q('C', 'Ścieżka ma 2 elementy, a wołasz getName(2). Co dostaniesz?', ['null', 'Ostatni element', 'IllegalArgumentException', 'Pusty Path'], 'Dobre numery to 0 i 1. Ostatni to getNameCount() - 1.'),
    49: Q('D', 'String nazwa = path.getFileName(); się nie kompiluje. Co poprawić?', ['Dopisać (String)', 'Dopisać .getName()', 'Zmienić na getParent()', 'Dopisać .toString()'], 'Metoda zwraca Path. Rzutowanie na String też się nie skompiluje.'),
    50: Q('C', 'Set<Path> ma a/b i a/./b. Ile elementów?', ['1', '0', '2', 'wyjątek'], 'Dla equals() to różne ścieżki. Dodawaj do zbioru dopiero wynik normalize().'),
    51: Q('A', 'Co wypisze Windows dla Path.of("a", "b")?', ['a\\b', 'a/b', 'a, b', 'ab'], 'Do wyświetlania użyty jest ukośnik systemu. Linux pokaże a/b.'),
    52: Q('C', 'Test porównuje path.toString() z "a/b" i pada tylko na Windows. Jak poprawić?', ['Usunąć test', 'Dodać trim()', 'Porównać z Path.of("a/b")', 'Użyć =='], 'equals() na obiektach Path nie zależy od ukośnika.'),
    53: Q('B', 'Który zapis jest najbezpieczniejszy na każdym systemie?', ['Path.of("dane\\\\a.txt")', 'Path.of("dane", "a.txt")', 'Path.of("C:\\\\dane\\\\a.txt")', 'Path.of("dane" + "a.txt")'], 'Podajesz same nazwy, a ukośnik wstawia Java.'),
    54: Q('C', 'Linux, Path.of("dane\\\\a.txt"). Ile ma elementów?', ['2', '0', '1', 'wyjątek'], 'Odwrotny ukośnik jest tam zwykłym znakiem w nazwie. Pliku a.txt w katalogu dane nie znajdziesz.'),
    55: Q('D', 'Czy Path.of("dane/a.txt") działa na Windows?', ['Nie, trzeba \\\\', 'Tylko w IDE', 'Tak, ale wolniej', 'Tak'], 'Java rozumie tam oba ukośniki. Dlatego / jest wygodny w kodzie.'),
    56: Q('A', 'Stara metoda zwraca File, a ty używasz Files. Co zrobisz?', ['file.toPath()', 'Path.of(file)', '(Path) file', 'file.getPath()'], 'getPath() zwraca String, a nie Path. Nazwa bywa myląca.'),
    57: Q('A', 'Masz Path, a biblioteka chce File. Co podasz?', ['path.toFile()', 'File.of(path)', 'new File(path)', 'path'], 'new File() przyjmuje String, więc z Path się nie skompiluje.'),
    58: Q('B', 'Co Path umie, a File nie?', ['Podać nazwę pliku', 'Policzyć drogę między dwiema ścieżkami', 'Podać katalog', 'Podać pełną ścieżkę'], 'Służy do tego relativize(). Pozostałe trzy rzeczy potrafią oba.'),
    59: Q('C', 'Windows, Path.of("raport?.txt"). Co się stanie?', ['Nic, to tylko napis', 'Znak ? zostanie usunięty', 'InvalidPathException', 'Znajdzie raport1.txt'], 'Windows zakazuje w nazwach m.in. ? i *. Path.of() sprawdza znaki, choć nie sprawdza istnienia pliku.'),
    60: Q('B', 'Nowy projekt. Jaki typ dać parametrowi „gdzie zapisać”?', ['String', 'Path', 'File', 'URL'], 'Kompilator nie pozwoli wtedy pomylić ścieżki z nazwą albo treścią.'),
    61: Q('D', 'Jak sprawdzić, która ścieżka jest głębsza?', ['Porównać długość napisu', 'Użyć compareTo()', 'Porównać getRoot()', 'Porównać getNameCount()'], 'Długi napis może mieć tylko jeden element.'),
    62: Q('B', 'Co wypisze:', ['true true', 'true false', 'false true', 'false false'], 'Path porównuje całe nazwy: dane2 to nie dane. String patrzy tylko na litery.', M('', 'String s = "dane2/a.txt";\nSystem.out.println(s.startsWith("dane") + " " + Path.of(s).startsWith("dane"));')),
    63: Q('D', 'Chcesz sprawdzić, czy w ścieżce jest katalog „test”. Co jest pewne?', ['path.toString().contains("test")', 'path.endsWith("test")', 'path.startsWith("test")', 'Pętla po elementach i equals()'], 'contains() znajdzie też „najtestowany” i „testy”. Pozostałe sprawdzają tylko koniec albo początek.'),
    64: Q('D', 'Windows: Path.of("api/*/opis") rzuca wyjątek. Jak zapisać wzór adresu?', ['Użyć **', 'Usunąć gwiazdkę', 'Użyć File', 'Trzymać wzór jako String'], 'Gwiazdka jest tam zakazana w nazwach plików. Wzór to nie ścieżka.'),
    65: Q('A', 'Użytkownik podaje nazwę pliku do pobrania i wpisuje ../../haslo.txt. Co mu grozi, a raczej tobie?', ['Pobierze plik spoza katalogu', 'Program się zawiesi', 'Nazwa będzie za długa', 'Plik się usunie'], 'Ten atak nazywa się path traversal. Po połączeniu sprawdź, czy wynik jest nadal w katalogu.'),
    66: Q('B', 'Połączyłeś bazę z nazwą od użytkownika. Jak sprawdzić, że nie wyszedł poza nią?', ['Czy nazwa zawiera kropkę', 'normalize(), a potem startsWith(baza)', 'Czy plik istnieje', 'Czy wynik jest pełną ścieżką'], 'Baza też musi być po normalize(), inaczej porównanie zawiedzie.'),
    67: Q('C', 'Co wypisze:', ['true true', 'false false', 'true false', 'false true'], 'Przed skróceniem pierwszym elementem jest dane. Po normalize() zostaje samo sekret.', M('', 'Path p = Path.of("dane/../sekret");\nSystem.out.println(p.startsWith("dane") + " " + p.normalize().startsWith("dane"));')),
    68: Q('A', 'Co wypisze:', ['false true', 'true true', 'true false', 'false false'], 'Ostatni element nazywa się a.txt, a nie .txt. Końcówkę liter sprawdza dopiero String.', M('', 'Path p = Path.of("dane/a.txt");\nSystem.out.println(p.endsWith(".txt") + " " + p.toString().endsWith(".txt"));')),
    69: Q('A', 'Jak ze sklep/buty/zimowe zrobić „sklep > buty > zimowe”?', ['Pętlą po elementach', 'p.join(" > ")', 'p + " > "', 'p.normalize(" > ")'], 'Elementy zbierzesz w StringJoiner(" > "). Zadziała tak samo na każdym systemie.'),
    70: Q('D', 'Chcesz najpierw krótsze ścieżki, a równe alfabetycznie. Co po comparingInt(Path::getNameCount)?', ['.reversed()', '.compareTo()', '.equals()', '.thenComparing(Comparator.naturalOrder())'], 'Druga zasada działa tylko przy remisie. Path ma własną kolejność.'),
    71: Q('A', 'a.relativize(b) działa w testach, a u użytkownika rzuca wyjątek. Co jest prawdopodobne?', ['Podał pełną ścieżkę zamiast krótkiej', 'Plik jest za duży', 'Nie ma pliku b', 'Ma nowszą Javę'], 'Obie muszą być tego samego rodzaju. Istnienie plików nie ma znaczenia.'),
    72: Q('A', 'Czemu resolve() i normalize() nie wymagają throws IOException?', ['Nie dotykają dysku', 'Ukrywają błędy', 'Są prywatne', 'Zwracają null po błędzie'], 'Nie mają jak trafić na brak pliku albo praw. Taki wyjątek ma toRealPath().'),
    73: Q('A', 'Która linia może rzucić NoSuchFileException?', ['Files.readString(p)', 'p.resolve("a")', 'p.getParent()', 'p.normalize()'], 'Tylko ona zagląda na dysk. Pozostałe pracują na samej ścieżce.'),
    74: Q('A', 'Co oznacza Path.of("")?', ['Bieżący katalog', 'Początek dysku', 'Brak ścieżki, czyli null', 'Plik bez nazwy'], 'Po toAbsolutePath() zobaczysz katalog, z którego działa program.'),
    75: Q('A', 'Mapa z kluczem Path nie znajduje wpisu, choć plik jest ten sam. Co poprawić?', ['Dodawać i szukać po clean = p.toAbsolutePath().normalize()', 'Zmienić mapę na TreeMap', 'Użyć ==', 'Dodać wpis dwa razy'], 'Ten sam plik można zapisać na wiele sposobów. Ustal jeden, zanim użyjesz ścieżki jako klucza.'),
    76: Q('D', 'Windows: Path.of("/dane").isAbsolute(). Co wyjdzie?', ['true', 'wyjątek', 'null', 'false'], 'Brakuje litery dysku, więc ścieżka nie mówi wszystkiego. Na Linuksie byłoby true.'),
    77: Q('A', 'Path.of("a/b").compareTo(Path.of("a/c")) daje liczbę ujemną. Co to znaczy?', ['a/b jest wcześniej', 'a/b jest krótsza', 'Ścieżki są równe', 'a/b nie istnieje'], 'Porównanie jest alfabetyczne. Ważny jest tylko znak wyniku.'),
    78: Q('A', 'Collections.sort(ścieżki) działa bez komparatora. Czemu?', ['Path ma własną kolejność', 'Sortuje po rozmiarze pliku', 'Każdy obiekt można sortować', 'Zostawia kolejność bez zmian'], 'Path jest Comparable. Rozmiaru pliku nawet nie zna.'),
    79: Q('B', 'Droga z a do a. Co zwróci relativize()?', ['.', 'Pustą ścieżkę', 'null', 'a'], 'Nie trzeba nigdzie iść. Po wypisaniu zobaczysz pusty wiersz.'),
    80: Q('D', 'Path wskazuje do środka pliku ZIP. Czy połączysz go przez resolve() z Path ze zwykłego dysku?', ['Tak, zawsze', 'Tak, po normalize()', 'Tylko na Linuksie', 'Nie, poleci ProviderMismatchException'], 'To dwa różne systemy plików. Zamień drugą ścieżkę na napis: zip.resolve(p.toString()).'),
    81: Q('B', 'Strona site/blog/a.html ma link do site/css/s.css. Od czego liczyć drogę?', ['Od site/blog/a.html', 'Od site/blog', 'Od site', 'Od początku dysku'], 'Przeglądarka zaczyna od katalogu strony. Wynik to ../css/s.css.'),
    82: Q('C', 'Policzyłeś link przez strona.relativize(css), bez getParent(). Co wyjdzie?', ['Dobry link', 'wyjątek', 'O jedno ../ za dużo', 'O jedno ../ za mało'], 'Plik strony został policzony jak katalog.'),
    83: Q('D', 'Która wersja safeResolve() jest dobra?', ['baza.resolve(n)', 'baza.resolve(n).normalize()', 'n.contains("..") ? null : baza.resolve(n)', 'normalize() i sprawdzenie startsWith(baza)'], 'Szukanie dwóch kropek nie zatrzyma pełnej ścieżki, np. C:/haslo.txt.'),
    84: Q('C', 'wynik.toString().startsWith("/dane") w kontroli bezpieczeństwa. Co przepuści?', ['Nic złego', '/inne/a.txt', '/dane2/a.txt', 'dane/a.txt'], 'Dla napisu dane2 też zaczyna się od dane. Path.startsWith() porówna całą nazwę.'),
    85: Q('B', 'Szukasz rozszerzenia przez path.toString().lastIndexOf(\'.\'). Kiedy wynik będzie zły?', ['Dla a.txt', 'Dla v1.2/opis', 'Dla dane/a.txt', 'Nigdy'], 'Znajdzie kropkę w nazwie katalogu. Zacznij od getFileName().'),
    86: Q('D', 'Plik kopia.tar.gz i lastIndexOf(\'.\'). Jakie rozszerzenie wyjdzie?', ['tar.gz', 'tar', 'kopia', 'gz'], 'Szukana jest ostatnia kropka. Dla tar.gz trzeba dodać osobny warunek.'),
    87: Q('D', 'for (String s : nazwy) p.resolve(s); a p się nie zmienia. Jak naprawić?', ['p.normalize() na końcu', 'p = nazwy', 'p.add(s)', 'p = p.resolve(s)'], 'Bez pętli wystarczy Path.of("dane", nazwy).'),
    88: Q('C', 'Testujesz program, który składa ścieżki. Czy potrzebujesz prawdziwych plików?', ['Tak, wszystkich', 'Tak, choć jednego', 'Nie, Path działa bez dysku', 'Nie, ale trzeba utworzyć katalogi'], 'Takie testy są szybkie. Plików potrzebujesz dopiero przy Files.'),
    89: Q('C', 'Która para ścieżek jest równa według equals()?', ['a/b i a/./b', 'a/b i /a/b', 'dane/ i dane', 'a i a/b/..'], 'Ukośnik na końcu jest pomijany. Kropki liczą się jako osobne elementy.'),
    90: Q('A', 'Jaka jest korzyść z Path zamiast String w kodzie?', ['Trudniej zgubić ukośnik lub pomylić nazwy', 'Plik czyta się szybciej', 'Ścieżka zawsze istnieje', 'Nie trzeba obsługiwać wyjątków'], 'Łączenie, porównywanie i dzielenie są gotowe i sprawdzone.'),
    91: Q('C', 'Co robi File, czego Path nie zrobi?', ['Poda nazwę', 'Poda katalog', 'Usunie plik', 'Poda pełną ścieżkę'], 'Path nie zmienia dysku. Usunięcie to Files.delete(path).'),
    92: Q('A', 'Masz Path i chcesz utworzyć katalog. Co wywołasz?', ['Files.createDirectory(path)', 'path.mkdir()', 'path.create()', 'new Path(path)'], 'Path mówi gdzie, a Files robi to na dysku.'),
    93: Q('A', 'Ścieżka przechodzi przez skrót do innego katalogu. Jak poznać prawdziwe miejsce?', ['toRealPath()', 'normalize()', 'toAbsolutePath()', 'getRoot()'], 'Jako jedyna z tych metod sprawdza dysk, więc plik musi istnieć.'),
    94: Q('C', 'IDE podpowiada kilka klas Path. Który import wybrać?', ['java.io.Path', 'java.util.Path', 'java.nio.file.Path', 'javax.ws.rs.Path'], 'Ostatnia służy do adresów w usługach sieciowych i nie ma nic wspólnego z plikami.'),
    95: Q('D', 'Przechodzisz w projekcie z File na Path. Co ułatwia zmianę?', ['Trzeba zmienić wszystko naraz', 'Path dziedziczy po File', 'File już nie działa', 'Zamiana w obie strony jest gotowa'], 'toPath() i toFile() pozwalają poprawiać kod po kawałku.'),
    96: Q('D', 'Nie masz praw do katalogu tajne. Co zrobi Path.of("tajne").resolve("a.txt")?', ['Poleci AccessDeniedException', 'Zwróci null', 'Poprosi o hasło', 'Zwróci tajne/a.txt'], 'Nikt nie pyta systemu o prawa. Odmowa przyjdzie przy odczycie przez Files.'),
    97: Q('D', 'Czemu dobrze jest sprawdzić ścieżkę, zanim użyjesz Files.delete()?', ['Bo delete() jest wolne', 'Bo Path wygaśnie', 'Bo wymaga tego kompilator', 'Bo Path pozwala sprawdzić cel bez szkody'], 'Wypisz toAbsolutePath().normalize() i zobacz, co naprawdę zniknie.'),
    98: Q('D', 'Zapisujesz ścieżki do pliku na Windows, a czytasz go na Linuksie. O co zadbać?', ['O wielkie litery', 'O rozmiar pliku', 'O nic', 'O zamianę \\ na /'], 'Na Linuksie a\\b byłoby jedną nazwą. Ukośnik / zadziała na obu.'),
    99: Q('B', 'Której metody nie ma w Path?', ['resolve()', 'exists()', 'getParent()', 'startsWith()'], 'Pytanie o istnienie to Files.exists(path).'),
    100: Q('C', 'Trzy zadania: dopisać nazwę, usunąć kropki, policzyć link. Które metody?', ['add(), trim(), link()', 'relativize(), resolve(), normalize()', 'resolve(), normalize(), relativize()', 'getName(), getRoot(), getParent()'], 'Każda zwraca nowy Path, więc pamiętaj o zapisaniu wyniku.'),
  },
  grafiki: [
    { plik: 'q-czesci', pytania: [16, 17, 41, 45, 46], svg: ['warstwy', { title: 'Path.of("C:/dane/maj/a.txt")',
      alt: 'getRoot C, getName 0 dane, getFileName a.txt, getParent C dane maj, getNameCount 3.',
      rows: [{ name: 'getRoot()', desc: 'początek dysku, nie liczy się jako nazwa', tag: 'C:\\', tone: 'net' }, { name: 'getName(0)', desc: 'pierwsza nazwa', tag: 'dane', tone: 'host' }, { name: 'getFileName()', desc: 'ostatnia nazwa', tag: 'a.txt', tone: 'ok' }, { name: 'getParent()', desc: 'wszystko przed ostatnią', tag: 'C:\\dane\\maj', tone: 'vio' }, { name: 'getNameCount()', desc: 'dane, maj, a.txt', tag: '3', tone: 'ok' }], note: 'Dla krótkiej ścieżki getRoot() zwraca null.' }] },
    { plik: 'q-sibling', pytania: [23, 24, 25, 29], svg: ['warstwy', { title: 'Path.of("dane/maj.txt")',
      alt: 'resolve dopisuje pod maj.txt, resolveSibling podmienia maj.txt.',
      rows: [{ name: 'resolve', desc: '("lipiec.txt"): dopisuje na końcu', tag: 'dane/maj.txt/...', tone: 'no' }, { name: 'resolveSibling', desc: '("lipiec.txt"): podmienia ostatni', tag: 'dane/lipiec.txt', tone: 'ok' }], note: 'resolve() wołaj na katalogu, resolveSibling() na pliku.' }] },
    { plik: 'q-normalize', pytania: [18, 31, 33, 34, 40], svg: ['warstwy', { title: 'Co zrobi normalize()?',
      alt: 'a/b/../c daje a/c, a/./b daje a/b, ../a zostaje, a/x/a zostaje.',
      rows: [{ name: 'a/b/../c', desc: 'wejście do b i powrót', tag: 'a/c', tone: 'ok' }, { name: 'a/./b', desc: 'kropka to „tutaj”', tag: 'a/b', tone: 'ok' }, { name: '../a', desc: 'nie wiadomo, co jest wyżej', tag: '../a', tone: 'host' }, { name: 'a/x/a', desc: 'nie ma kropek', tag: 'a/x/a', tone: 'net' }], note: 'Dysk nie jest sprawdzany.' }] },
    { plik: 'q-link', pytania: [35, 38, 81, 82], svg: ['warstwy', { title: 'Link ze strony site/blog/a.html do site/css/s.css',
      alt: 'Od katalogu strony wychodzi ../css/s.css, od pliku o jeden poziom za dużo.',
      rows: [{ name: 'site/blog', desc: 'od katalogu strony', tag: '../css/s.css', tone: 'ok' }, { name: 'site/blog/a.html', desc: 'od samego pliku, za daleko', tag: '../../css/s.css', tone: 'no' }], note: 'strona.getParent().relativize(css)' }] },
    { plik: 'q-atak', pytania: [22, 65, 66, 83, 84], svg: ['przeplyw', { title: 'Nazwa od użytkownika: ../haslo.txt',
      alt: 'Połącz z bazą, usuń kropki, sprawdź startsWith, odmów.',
      steps: [{ code: 'resolve', lines: ['/app/pliki/', '../haslo.txt'], tone: 'net' }, { code: 'normalize', lines: ['/app/', 'haslo.txt'], tone: 'host' }, { code: 'startsWith', lines: ['czy nadal w', '/app/pliki?'], tone: 'host' }, { code: 'odmowa', lines: ['nie,', 'więc wyjątek'], tone: 'no' }],
      note: 'Ta sama kontrola zatrzyma pełną ścieżkę, np. /etc/passwd.' }] },
    { plik: 'q-litery', pytania: [62, 63, 68, 85], svg: ['warstwy', { title: 'String patrzy na litery, Path na nazwy',
      alt: 'dane2 zaczyna się od dane tylko dla String, a.txt kończy się na .txt tylko dla String.',
      rows: [{ name: 'String', desc: '"dane2/a.txt" zaczyna się od "dane"', tag: 'true', tone: 'host' }, { name: 'Path', desc: 'dane2 to inna nazwa niż dane', tag: 'false', tone: 'net' }, { name: 'String', desc: '"dane2/a.txt" kończy się na ".txt"', tag: 'true', tone: 'host' }, { name: 'Path', desc: 'ostatnia nazwa to a.txt', tag: 'false', tone: 'net' }], note: 'Katalog sprawdzaj przez Path, a rozszerzenie przez String.' }] },
    { plik: 'q-dysk', pytania: [5, 32, 73, 92, 93, 96], svg: ['warstwy', { title: 'Kto zagląda na dysk?',
      alt: 'Path.of, resolve, normalize nie, toRealPath i Files tak.',
      rows: [{ name: 'Path.of()', desc: 'tworzy ścieżkę', tag: 'nie', tone: 'ok' }, { name: 'resolve()', desc: 'tak samo normalize() i relativize()', tag: 'nie', tone: 'ok' }, { name: 'toRealPath()', desc: 'plik musi istnieć', tag: 'tak', tone: 'host' }, { name: 'Files...', desc: 'czyta, tworzy, usuwa', tag: 'tak', tone: 'host' }], note: 'Tylko metody z „tak” mogą rzucić IOException.' }] },
  ],
};
