// 04/08 File
const M = (klasy, main) => 'import java.io.*;\nimport java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.${x};\n`).join('') + '\n';
const F = ['io.File', 'io.IOException', 'nio.file.Files'];
const DIR = '    File dir = Files.createTempDirectory("zad").toFile();\n';
// usuwanie katalogu z zawartoscia, potrzebne do sprzatania w wielu rozwiazaniach
const DEL = `

static void deleteAll(File file) {
    File[] children = file.listFiles(); // null dla zwykłego pliku
    if (children != null) for (File child : children) deleteAll(child);
    file.delete();
}`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Program często musi zapytać o plik, zanim go otworzy: czy istnieje, jaki ma rozmiar, co leży w katalogu. Robi to klasa `File`. Jest stara, ale spotkasz ją w wielu projektach. Najważniejsza rzecz do zapamiętania: `File` prawie nigdy nie rzuca wyjątku, tylko po cichu zwraca `false` albo `null`.' },
    { naglowek: 'Czym jest File — i czym NIE jest', nowyNaglowek: 'File to ścieżka, a nie plik', tekst: 'Obiekt `File` przechowuje tylko ścieżkę, np. `dane/raport.txt`. Nie ma w nim treści, a plik o tej nazwie wcale nie musi istnieć. `new File("raport.txt")` niczego nie tworzy na dysku.\n\nTo samo robi `File` dla katalogów. Do czytania i pisania nadal potrzebujesz strumieni albo klasy `Files`.' },
    { naglowek: 'File jako karteczka z adresem', nowyNaglowek: 'Karteczka z adresem', tekst: 'Obiekt `File` jest jak karteczka z adresem. Możesz napisać adres domu, którego nikt nie zbudował. Dopiero `exists()` idzie na miejsce i sprawdza, `mkdir()` buduje, a `delete()` burzy.' },
    { naglowek: 'Opis ścieżki a rzeczywisty stan dysku', nowyNaglowek: 'Co dotyka dysku?', tekst: 'Metody z nazwą i ścieżką działają na samym napisie. Pozostałe pytają system za każdym razem od nowa.', kod: `File plik = new File("dane/raport.txt");

plik.getName();   // raport.txt   sam napis
plik.getParent(); // dane         sam napis
plik.exists();    // pyta dysk
plik.length();    // pyta dysk
plik.delete();    // zmienia dysk` },
    { naglowek: 'Sprawdzanie istnienia i typu', nowyNaglowek: 'Pierwsze pytania', tekst: 'Dla ścieżki, której nie ma, wszystkie trzy pierwsze metody zwrócą `false`, a `length()` zwróci 0.', kod: `File plik = new File("raport.txt");
System.out.println(plik.exists());      // czy coś tam jest
System.out.println(plik.isFile());      // czy to zwykły plik
System.out.println(plik.isDirectory()); // czy to katalog
System.out.println(plik.length());      // rozmiar w bajtach` },
    { naglowek: 'Praktyczny przypadek: tworzenie zagnieżdżonej struktury i filtrowanie zawartości', nowyNaglowek: 'Praktyka: raporty w katalogu', tekst: '`mkdirs()` tworzy katalogi, a `listFiles()` z warunkiem wybiera to, co cię interesuje.', kod: `File katalog = new File("dane/raporty");
if (!katalog.isDirectory() && !katalog.mkdirs()) {
    throw new IOException("nie mogę utworzyć " + katalog);
}
File[] raporty = katalog.listFiles(f -> f.getName().endsWith(".txt"));
if (raporty != null) {
    for (File f : raporty) System.out.println(f.getName() + " " + f.length());
}` },
    { naglowek: 'Co dzieje się przy mkdir() na ścieżce z brakującym rodzicem', nowyNaglowek: 'mkdir() czy mkdirs()?', tekst: 'Chcesz katalog `dane/raporty/2026`, a nie ma nawet `dane`.\n\n1. `mkdir()` tworzy tylko ostatni katalog, czyli `2026`. Nie ma go gdzie wstawić, więc zwraca `false`.\n2. `mkdirs()` tworzy po kolei `dane`, `raporty` i `2026`, po czym zwraca `true`.\n3. Drugie `mkdirs()` zwróci `false`, bo nie było już nic do zrobienia. To nie jest błąd.\n\nDlatego `false` z `mkdirs()` sprawdzaj razem z `isDirectory()`.', grafika: { plik: 'mkdir', svg: ['warstwy', {
      title: 'Tworzysz dane/raporty/2026',
      alt: 'mkdir bez rodziców daje false, mkdirs true, drugie mkdirs false choć katalog jest.',
      rows: [{ name: 'mkdir()', desc: 'nie ma katalogu dane/raporty', tag: 'false', tone: 'no' }, { name: 'mkdirs()', desc: 'tworzy wszystkie trzy', tag: 'true', tone: 'ok' }, { name: 'mkdirs()', desc: 'drugi raz: katalog już jest', tag: 'false', tone: 'host' }],
      note: 'Po false sprawdź isDirectory(), żeby odróżnić błąd od „już było”.' }] } },
    { naglowek: 'listFiles() może zwrócić null', nowyNaglowek: 'listFiles() i null', tekst: 'Dla pustego katalogu dostaniesz pustą tablicę. Ale gdy ścieżka nie istnieje, jest plikiem albo nie masz do niej praw, `listFiles()` zwraca `null`. Pętla po takim wyniku rzuci `NullPointerException`. Kolejność plików też nie jest ustalona, więc w razie potrzeby posortuj je przez `Arrays.sort()`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Starszy kod i biblioteki, które przyjmują `File`.\n- Okna wyboru pliku w programach okienkowych: `JFileChooser` zwraca `File`.\n- Małe programy porządkujące katalogi.\n- Sprawdzanie, czy plik z ustawieniami w ogóle jest.' },
    { naglowek: 'Pułapka: ignorowanie wartości boolean zwracanej przez mkdir()/delete()/renameTo()', nowyNaglowek: 'Pułapka: błąd bez wyjątku', tekst: '`mkdir()`, `delete()` i `renameTo()` po niepowodzeniu zwracają `false`, bez żadnego wyjaśnienia. Jeśli tego nie sprawdzisz, program będzie działał dalej z katalogiem, którego nie ma, albo plikiem, który miał zniknąć.' },
    { naglowek: 'Ignorowanie wyniku mkdir()', nowyNaglowek: 'Zignorowane false', tekst: 'Wyjątek poleci dopiero w następnej linii i wskaże niewłaściwe miejsce.', kod: `File katalog = new File("dane/raporty/2026");
katalog.mkdir(); // false, a nikt tego nie widzi
new FileWriter(new File(katalog, "a.txt")); // FileNotFoundException` },
    { naglowek: 'Naprawa: sprawdź wynik i użyj mkdirs() dla zagnieżdżonych ścieżek', nowyNaglowek: 'Naprawa: sprawdź wynik', tekst: 'Najpierw sprawdzasz, czy katalog już jest, a dopiero potem go tworzysz.', kod: `File katalog = new File("dane/raporty/2026");
if (!katalog.isDirectory() && !katalog.mkdirs()) {
    throw new IOException("nie mogę utworzyć " + katalog);
}` },
    { naglowek: 'Kiedy File, a kiedy Path/Files', nowyNaglowek: 'File czy Files?', tekst: 'W nowym kodzie używaj `Path` i `Files` z dwóch następnych lekcji. `Files.delete()` powie w wyjątku, czy pliku nie było, czy katalog nie był pusty. `file.delete()` zwróci samo `false`.\n\n`File` znać trzeba, bo jest w starszym kodzie. Zamiana jest prosta: `file.toPath()` i `path.toFile()`.', grafika: { plik: 'czemu', svg: ['warstwy', {
      title: 'Usuwanie się nie udało. Co wiesz?',
      alt: 'File.delete zwraca zawsze false, Files.delete rzuca wyjątek nazwany od przyczyny.',
      rows: [{ name: 'file.delete()', desc: 'nie było pliku', tag: 'false', tone: 'no' }, { name: 'file.delete()', desc: 'katalog nie był pusty', tag: 'false', tone: 'no' }, { name: 'Files.delete(path)', desc: 'nie było pliku', tag: 'NoSuchFile', tone: 'ok' }, { name: 'Files.delete(path)', desc: 'katalog nie był pusty', tag: 'NotEmpty', tone: 'ok' }],
      note: 'Pełne nazwy: NoSuchFileException i DirectoryNotEmptyException.' }] } },
    { naglowek: 'Katalog metod klasy File', nowyNaglowek: 'Najważniejsze metody', tekst: 'Pytania:\n- `exists()`, `isFile()`, `isDirectory()`,\n- `length()`: rozmiar w bajtach,\n- `lastModified()`: czas zmiany w milisekundach,\n- `canRead()`, `canWrite()`: prawa dostępu.\n\nSama ścieżka:\n- `getName()`, `getParent()`, `getAbsolutePath()`.\n\nZmiany na dysku:\n- `createNewFile()`: pusty plik; jako jedyna z tej grupy rzuca `IOException`,\n- `mkdir()`, `mkdirs()`: katalogi,\n- `renameTo(cel)`: nowa nazwa lub przeniesienie,\n- `delete()`: plik albo pusty katalog, od razu i bez kosza.\n\nZawartość katalogu:\n- `list()`: same nazwy,\n- `listFiles()`: obiekty `File`.', kod: `File katalog = new File("dane");
File plik = new File(katalog, "raport.txt"); // sam wstawi / albo \\
System.out.println(plik.getName());   // raport.txt
System.out.println(plik.getParent()); // dane` },
    { naglowek: 'Podsumowanie', tekst: '`File` to ścieżka, a nie plik. Metody zmieniające dysk zwracają `false` zamiast rzucać wyjątek, więc sprawdzaj wynik. `mkdirs()` tworzy całą ścieżkę, a `delete()` nie usunie katalogu z zawartością. `listFiles()` może dać `null`. W nowym kodzie wybieraj `Path` i `Files`.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Utwórz obiekt File dla pliku, którego nie ma. Sprawdź exists(), potem dwa razy wywołaj createNewFile() i wypisz wyniki.', hint: 'Drugie createNewFile() zwróci false, bo plik już jest.', solution: imp(...F) + `public static void main(String[] args) throws IOException {
${DIR}    File file = new File(dir, "a.txt");
    System.out.println(file.exists());        // false
    System.out.println(file.createNewFile()); // true
    System.out.println(file.createNewFile()); // false, niczego nie skasowało
    System.out.println(file.exists());        // true
    file.delete();
    dir.delete();
}` },
    2: { prompt: 'Utwórz katalog przez mkdir() dwa razy pod rząd. Wypisz wyniki i sprawdź isDirectory().', hint: 'Za drugim razem katalog już istnieje, więc wynik to false.', solution: imp(...F) + `public static void main(String[] args) throws IOException {
${DIR}    File sub = new File(dir, "raporty");
    System.out.println(sub.mkdir());       // true
    System.out.println(sub.mkdir());       // false
    System.out.println(sub.isDirectory()); // true
    sub.delete();
    dir.delete();
}` },
    3: { prompt: 'Dla ścieżki a/b/c, której nie ma, wywołaj mkdir(), a potem mkdirs(). Na końcu usuń wszystkie trzy katalogi.', hint: 'Usuwaj od najgłębszego. getParentFile() daje katalog wyżej.', solution: imp(...F) + `public static void main(String[] args) throws IOException {
${DIR}    File deep = new File(dir, "a/b/c");
    System.out.println(deep.mkdir());  // false, nie ma a/b
    System.out.println(deep.mkdirs()); // true
    for (File f = deep; !f.equals(dir); f = f.getParentFile()) {
        System.out.println("usuwam " + f.getName() + ": " + f.delete()); // c, b, a
    }
    dir.delete();
}` },
    4: { prompt: 'Dla pliku, katalogu i ścieżki, której nie ma, wypisz exists(), isFile() i isDirectory().', hint: 'Napisz jedną metodę describe(File) i wywołaj ją trzy razy.', solution: imp(...F) + `static void describe(File f) {
    System.out.println(f.getName() + " " + f.exists() + " " + f.isFile() + " " + f.isDirectory());
}

public static void main(String[] args) throws IOException {
${DIR}    File file = new File(dir, "plik.txt"), sub = new File(dir, "katalog");
    file.createNewFile();
    sub.mkdir();
    describe(file);                    // plik.txt true true false
    describe(sub);                     // katalog true false true
    describe(new File(dir, "brak"));   // brak false false false
    file.delete();
    sub.delete();
    dir.delete();
}` },
    5: { prompt: 'Dla new File("dane/raport.txt") wypisz nazwę, katalog i pełną ścieżkę. Zrób to też dla new File("raport.txt") i zobacz, kiedy getParent() daje null.', hint: 'Plik nie musi istnieć. getParent() widzi tylko to, co podano w konstruktorze.', solution: `import java.io.File;

public static void main(String[] args) {
    for (File f : new File[]{new File("dane/raport.txt"), new File("raport.txt")}) {
        System.out.println(f.getName());
        System.out.println(f.getParent());       // dane, a potem null
        System.out.println(f.getAbsolutePath()); // katalog programu + ścieżka
    }
    // katalog z pełnej ścieżki:
    System.out.println(new File("raport.txt").getAbsoluteFile().getParent() != null); // true
}` },
    6: { prompt: 'Utwórz plik, usuń go i wypisz wynik delete(). Potem usuń go drugi raz. Porównaj z tym, co zrobi Files.delete().', hint: 'delete() zwróci false, a Files.delete() rzuci NoSuchFileException.', solution: imp(...F, 'nio.file.NoSuchFileException') + `public static void main(String[] args) throws IOException {
${DIR}    File file = new File(dir, "a.txt");
    file.createNewFile();
    System.out.println(file.delete()); // true
    System.out.println(file.delete()); // false, nie wiadomo czemu
    try {
        Files.delete(file.toPath());
    } catch (NoSuchFileException e) {
        System.out.println("nie ma pliku"); // tu przyczyna jest znana
    }
    dir.delete();
}` },
    7: { prompt: 'Sprawdź length() dla pliku, którego nie ma, dla pustego i po zapisaniu słowa „żółw”. Czemu nie wyszło 4?', hint: 'length() liczy bajty. Polskie litery zajmują w UTF-8 po dwa.', solution: imp(...F) + `public static void main(String[] args) throws IOException {
${DIR}    File file = new File(dir, "a.txt");
    System.out.println(file.length()); // 0, choć pliku nie ma
    file.createNewFile();
    System.out.println(file.length()); // 0
    Files.writeString(file.toPath(), "żółw");
    System.out.println(file.length()); // 7: ż, ó, ł po dwa bajty i w
    file.delete();
    dir.delete();
}` },
    8: { prompt: 'Utwórz katalog z plikami b.log, a.txt i c.csv. Wypisz nazwy w kolejności alfabetycznej. Obsłuż null.', hint: 'listFiles() nie gwarantuje kolejności. File można posortować przez Arrays.sort().', solution: imp(...F, 'util.Arrays') + `public static void main(String[] args) throws IOException {
${DIR}    for (String name : new String[]{"b.log", "a.txt", "c.csv"}) new File(dir, name).createNewFile();
    File[] files = dir.listFiles();
    if (files == null) throw new IOException("nie mogę odczytać " + dir);
    Arrays.sort(files);
    for (File f : files) {
        System.out.println(f.getName()); // a.txt, b.log, c.csv
        f.delete();
    }
    dir.delete();
}` },
    9: { prompt: 'Zmień nazwę stary.txt na nowy.txt. Sprawdź wynik i istnienie obu plików. Co zwraca getName() starego obiektu?', hint: 'Obiekt File się nie zmienia. Nadal ma starą ścieżkę.', solution: imp(...F) + `public static void main(String[] args) throws IOException {
${DIR}    File old = new File(dir, "stary.txt"), renamed = new File(dir, "nowy.txt");
    old.createNewFile();
    System.out.println(old.renameTo(renamed)); // true
    System.out.println(old.exists() + " " + renamed.exists()); // false true
    System.out.println(old.getName()); // stary.txt
    renamed.delete();
    dir.delete();
}` },
    10: { prompt: 'Spróbuj usunąć pusty katalog i katalog z plikiem. Potem usuń ten drugi poprawnie.', hint: 'Najpierw plik, potem katalog.', solution: imp(...F) + `public static void main(String[] args) throws IOException {
${DIR}    File empty = new File(dir, "pusty"), full = new File(dir, "pelny");
    empty.mkdir();
    full.mkdir();
    File file = new File(full, "a.txt");
    file.createNewFile();
    System.out.println(empty.delete()); // true
    System.out.println(full.delete());  // false
    System.out.println(file.delete() && full.delete()); // true
    dir.delete();
}` },
    11: { prompt: 'Wypisz tylko pliki .log, także te z końcówką .LOG. Katalog o nazwie „stare.log” ma być pominięty.', hint: 'Sprawdź f.isFile() i nazwę zamienioną na małe litery.', solution: imp(...F, 'util.Arrays') + `public static void main(String[] args) throws IOException {
${DIR}    for (String name : new String[]{"a.txt", "b.log", "C.LOG"}) new File(dir, name).createNewFile();
    new File(dir, "stare.log").mkdir();
    File[] logs = dir.listFiles(f -> f.isFile() && f.getName().toLowerCase().endsWith(".log"));
    for (File f : logs) System.out.println(f.getName()); // b.log i C.LOG
    for (File f : dir.listFiles()) f.delete();
    dir.delete();
}` },
    12: { prompt: 'Utwórz pliki o rozmiarach 1, 50 i 100 bajtów. Wypisz te większe niż 50 bajtów, a potem wszystkie od największego.', hint: 'Comparator.comparingLong(File::length).reversed().', solution: imp(...F, 'util.Arrays', 'util.Comparator') + `public static void main(String[] args) throws IOException {
${DIR}    for (int size : new int[]{1, 50, 100}) {
        Files.writeString(new File(dir, "plik" + size + ".txt").toPath(), "x".repeat(size));
    }
    for (File f : dir.listFiles(f -> f.length() > 50)) System.out.println(f.getName()); // plik100.txt
    File[] all = dir.listFiles();
    Arrays.sort(all, Comparator.comparingLong(File::length).reversed());
    for (File f : all) {
        System.out.println(f.getName() + " " + f.length()); // 100, 50, 1
        f.delete();
    }
    dir.delete();
}` },
    13: { prompt: 'Napisz metodę, która liczy osobno pliki i katalogi w podanym miejscu. Dla ścieżki, która nie jest katalogiem, ma rzucić wyjątek z jasnym opisem.', hint: 'Gdy listFiles() zwróci null, rzuć IOException.', solution: imp(...F) + `static String count(File dir) throws IOException {
    File[] children = dir.listFiles();
    if (children == null) throw new IOException("to nie jest katalog: " + dir.getName());
    int files = 0, dirs = 0;
    for (File f : children) {
        if (f.isDirectory()) dirs++;
        else files++;
    }
    return "pliki " + files + ", katalogi " + dirs;
}

public static void main(String[] args) throws IOException {
${DIR}    File a = new File(dir, "a.txt"), b = new File(dir, "b.txt"), sub = new File(dir, "sub");
    a.createNewFile();
    b.createNewFile();
    sub.mkdir();
    System.out.println(count(dir)); // pliki 2, katalogi 1
    try {
        count(a);
    } catch (IOException e) {
        System.out.println(e.getMessage()); // to nie jest katalog: a.txt
    }
    a.delete();
    b.delete();
    sub.delete();
    dir.delete();
}` },
    14: { prompt: 'Wypisz całe drzewo katalogów z wcięciami: na każdym poziomie dwie spacje więcej. Posortuj nazwy.', hint: 'Metoda wypisuje siebie, a potem wywołuje się dla każdego dziecka z większym poziomem.', solution: imp(...F, 'util.Arrays') + `static void show(File file, int level) {
    System.out.println("  ".repeat(level) + file.getName());
    File[] children = file.listFiles(); // null dla zwykłego pliku
    if (children == null) return;
    Arrays.sort(children);
    for (File child : children) show(child, level + 1);
}

public static void main(String[] args) throws IOException {
${DIR}    File root = new File(dir, "projekt");
    new File(root, "src/model").mkdirs();
    new File(root, "src/Main.java").createNewFile();
    new File(root, "src/model/User.java").createNewFile();
    new File(root, "README").createNewFile();
    show(root, 0);
    deleteAll(dir);
}${DEL}` },
    15: { prompt: 'Napisz deleteAll(File), która usuwa katalog z całą zawartością i zwraca, czy się udało. Sprawdź na katalogu z podkatalogami.', hint: 'Najpierw dzieci, na końcu sam katalog. Usuwaj tylko to, co sam utworzyłeś.', solution: imp(...F) + `static boolean deleteAll(File file) {
    boolean ok = true;
    File[] children = file.listFiles();
    if (children != null) {
        for (File child : children) ok &= deleteAll(child);
    }
    return file.delete() && ok;
}

public static void main(String[] args) throws IOException {
${DIR}    new File(dir, "a/b").mkdirs();
    new File(dir, "a/x.txt").createNewFile();
    new File(dir, "a/b/y.txt").createNewFile();
    System.out.println(dir.delete());    // false, nie jest pusty
    System.out.println(deleteAll(dir));  // true
    System.out.println(dir.exists());    // false
}` },
    16: { prompt: 'Znajdź największy plik w katalogu. Podkatalogi pomiń. Dla katalogu bez plików zwróć pusty Optional.', hint: 'Arrays.stream(pliki).max(Comparator.comparingLong(File::length)).', solution: imp(...F, 'util.Arrays', 'util.Comparator', 'util.Optional') + `static Optional<File> largest(File dir) {
    File[] files = dir.listFiles(File::isFile);
    if (files == null) return Optional.empty();
    return Arrays.stream(files).max(Comparator.comparingLong(File::length));
}

public static void main(String[] args) throws IOException {
${DIR}    System.out.println(largest(dir)); // Optional.empty
    Files.writeString(new File(dir, "maly.txt").toPath(), "x");
    Files.writeString(new File(dir, "duzy.txt").toPath(), "x".repeat(500));
    File found = largest(dir).orElseThrow();
    System.out.println(found.getName() + " " + found.length()); // duzy.txt 500
    for (File f : dir.listFiles()) f.delete();
    dir.delete();
}` },
    17: { prompt: 'Napisz safeRename(z, na), która nie nadpisze istniejącego pliku i zawsze poda przyczynę niepowodzenia. Sprawdź trzy przypadki: kolizję, brak pliku i sukces.', hint: 'Na Linuksie renameTo() nadpisuje istniejący plik, na Windows zwraca false. Sprawdź exists() samemu.', solution: imp(...F) + `static String safeRename(File from, File to) {
    if (!from.exists()) return "nie ma " + from.getName();
    if (to.exists()) return to.getName() + " już istnieje";
    return from.renameTo(to) ? "zmieniono" : "nie udało się";
}

public static void main(String[] args) throws IOException {
${DIR}    File a = new File(dir, "a.txt"), b = new File(dir, "b.txt"), c = new File(dir, "c.txt");
    a.createNewFile();
    b.createNewFile();
    System.out.println(safeRename(a, b)); // b.txt już istnieje
    System.out.println(safeRename(c, a)); // nie ma c.txt
    System.out.println(safeRename(a, c)); // zmieniono
    b.delete();
    c.delete();
    dir.delete();
}` },
    18: { prompt: 'Przenieś plik do innego katalogu przez renameTo(). Najpierw spróbuj, gdy katalog docelowy jeszcze nie istnieje.', hint: 'Nowa ścieżka to new File(katalogDocelowy, plik.getName()).', solution: imp(...F) + `public static void main(String[] args) throws IOException {
${DIR}    File file = new File(dir, "a.txt"), archive = new File(dir, "archiwum");
    Files.writeString(file.toPath(), "treść");
    File target = new File(archive, file.getName());
    System.out.println(file.renameTo(target)); // false, nie ma katalogu
    archive.mkdir();
    System.out.println(file.renameTo(target)); // true
    System.out.println(file.exists() + " " + Files.readString(target.toPath())); // false treść
    target.delete();
    archive.delete();
    dir.delete();
}` },
    19: { prompt: 'Wypisz pliki o nazwach od „raport_” do „.txt”. Użyj raz warunku na File, a raz na (katalog, nazwa).', hint: 'listFiles() przyjmuje lambdę z jednym parametrem albo z dwoma.', solution: imp(...F) + `public static void main(String[] args) throws IOException {
${DIR}    for (String name : new String[]{"raport_1.txt", "raport_2.csv", "notatka.txt"}) {
        new File(dir, name).createNewFile();
    }
    File[] first = dir.listFiles(f -> f.getName().startsWith("raport_") && f.getName().endsWith(".txt"));
    File[] second = dir.listFiles((parent, name) -> name.startsWith("raport_") && name.endsWith(".txt"));
    System.out.println(first[0].getName() + " " + first.length);   // raport_1.txt 1
    System.out.println(second[0].getName() + " " + second.length); // raport_1.txt 1
    for (File f : dir.listFiles()) f.delete();
    dir.delete();
}` },
    20: { prompt: 'Policz rozmiar katalogu razem z podkatalogami. Porównaj z tym, co zwraca length() samego katalogu.', hint: 'length() dla katalogu nie jest sumą plików. Sumuj rekurencyjnie, w long.', solution: imp(...F) + `static long size(File file) {
    File[] children = file.listFiles();
    if (children == null) return file.length();
    long sum = 0;
    for (File child : children) sum += size(child);
    return sum;
}

public static void main(String[] args) throws IOException {
${DIR}    new File(dir, "a/b").mkdirs();
    Files.writeString(new File(dir, "x.txt").toPath(), "x".repeat(100));
    Files.writeString(new File(dir, "a/b/y.txt").toPath(), "y".repeat(50));
    System.out.println(size(dir));          // 150
    System.out.println(dir.length() == 150); // false
    deleteAll(dir);
}${DEL}` },
    21: { prompt: 'Znajdź pliki o takiej samej treści. Najpierw porównaj rozmiary, a treść tylko przy równych. Policz, ile razy trzeba było czytać treść.', hint: 'Files.mismatch(a, b) zwraca -1, gdy pliki są identyczne.', solution: imp(...F, 'util.Arrays') + `public static void main(String[] args) throws IOException {
${DIR}    String[][] data = {{"a.txt", "kot"}, {"b.txt", "pies!"}, {"c.txt", "kot"}, {"d.txt", "las"}};
    for (String[] d : data) Files.writeString(new File(dir, d[0]).toPath(), d[1]);
    File[] files = dir.listFiles();
    Arrays.sort(files);
    int compared = 0;
    for (int i = 0; i < files.length; i++) {
        for (int j = i + 1; j < files.length; j++) {
            if (files[i].length() != files[j].length()) continue;
            compared++;
            if (Files.mismatch(files[i].toPath(), files[j].toPath()) == -1) {
                System.out.println(files[i].getName() + " = " + files[j].getName()); // a.txt = c.txt
            }
        }
    }
    System.out.println("porównań treści: " + compared); // 3 zamiast 6
    for (File f : files) f.delete();
    dir.delete();
}` },
    22: { prompt: 'Narysuj drzewo katalogów znakami „|-- ” i „\\-- ”. Drugi znak ma być przy ostatnim elemencie. Katalogi oznacz ukośnikiem na końcu.', hint: 'Przekazuj w dół napis z wcięciem: „|   ” albo cztery spacje po ostatnim.', solution: imp(...F, 'util.Arrays') + `static void tree(File dir, String indent) {
    File[] children = dir.listFiles();
    if (children == null) return;
    Arrays.sort(children);
    for (int i = 0; i < children.length; i++) {
        boolean last = i == children.length - 1;
        File child = children[i];
        System.out.println(indent + (last ? "\\\\-- " : "|-- ") + child.getName() + (child.isDirectory() ? "/" : ""));
        tree(child, indent + (last ? "    " : "|   "));
    }
}

public static void main(String[] args) throws IOException {
${DIR}    new File(dir, "docs").mkdir();
    new File(dir, "src/model").mkdirs();
    new File(dir, "docs/opis.txt").createNewFile();
    new File(dir, "src/model/User.java").createNewFile();
    new File(dir, "src/Main.java").createNewFile();
    tree(dir, "");
    deleteAll(dir);
}${DEL}` },
    23: { prompt: 'Rozłóż pliki do podkatalogów według rozszerzenia. Pliki bez rozszerzenia dostają katalog „inne”. Wypisz, co się nie udało.', hint: 'Kropka na pozycji 0, jak w .gitignore, to nie rozszerzenie. Sprawdź lastIndexOf(\'.\') > 0.', solution: imp(...F) + `static String extension(String name) {
    int dot = name.lastIndexOf('.');
    return dot > 0 && dot < name.length() - 1 ? name.substring(dot + 1).toLowerCase() : "inne";
}

public static void main(String[] args) throws IOException {
${DIR}    for (String name : new String[]{"a.txt", "b.TXT", "foto.jpg", "README", ".gitignore"}) {
        new File(dir, name).createNewFile();
    }
    for (File f : dir.listFiles(File::isFile)) {
        File sub = new File(dir, extension(f.getName()));
        if (!sub.isDirectory() && !sub.mkdir()) throw new IOException("nie mogę utworzyć " + sub);
        if (!f.renameTo(new File(sub, f.getName()))) System.out.println("nie przeniesiono " + f.getName());
    }
    for (String sub : new String[]{"txt", "jpg", "inne"}) {
        System.out.println(sub + ": " + new File(dir, sub).list().length); // 2, 1, 2
    }
    deleteAll(dir);
}${DEL}` },
    24: { prompt: 'Usuń pliki starsze niż podana liczba dni. Sprawdź dla 30 dni i wyjaśnij, czemu 30 * 24 * 60 * 60 * 1000 daje zły wynik.', hint: 'Iloczyn nie mieści się w int. Wystarczy 30L albo Duration.ofDays(30).toMillis().', solution: imp(...F, 'time.Duration') + `static int deleteOlderThan(File dir, int days) {
    long limit = System.currentTimeMillis() - Duration.ofDays(days).toMillis();
    File[] old = dir.listFiles(f -> f.isFile() && f.lastModified() < limit);
    int count = 0;
    if (old != null) for (File f : old) if (f.delete()) count++;
    return count;
}

public static void main(String[] args) throws IOException {
    System.out.println(30 * 24 * 60 * 60 * 1000);  // -1702967296, wynik się „przekręcił”
    System.out.println(30L * 24 * 60 * 60 * 1000); // 2592000000
${DIR}    for (int days : new int[]{0, 10, 40, 100}) {
        File f = new File(dir, "log" + days + ".txt");
        f.createNewFile();
        f.setLastModified(System.currentTimeMillis() - Duration.ofDays(days).toMillis());
    }
    System.out.println(deleteOlderThan(dir, 30)); // 2
    System.out.println(dir.list().length);        // 2
    for (File f : dir.listFiles()) f.delete();
    dir.delete();
}` },
    25: { prompt: 'Napisz safeWrite(plik, treść): przed nadpisaniem ma skopiować starą wersję do pliku z końcówką .bak. Gdy kopii nie uda się zrobić, nie wolno ruszyć oryginału.', hint: 'Files.copy() rzuca wyjątek, więc kod po nim się nie wykona.', solution: imp(...F, 'nio.file.StandardCopyOption') + `static void safeWrite(File target, String content) throws IOException {
    if (target.exists()) {
        File backup = new File(target.getPath() + ".bak");
        Files.copy(target.toPath(), backup.toPath(), StandardCopyOption.REPLACE_EXISTING);
    }
    Files.writeString(target.toPath(), content);
}

public static void main(String[] args) throws IOException {
${DIR}    File file = new File(dir, "ustawienia.txt"), backup = new File(dir, "ustawienia.txt.bak");
    safeWrite(file, "wersja 1");
    System.out.println(backup.exists()); // false
    safeWrite(file, "wersja 2");
    safeWrite(file, "wersja 3");
    System.out.println(Files.readString(file.toPath()));   // wersja 3
    System.out.println(Files.readString(backup.toPath())); // wersja 2
    file.delete();
    backup.delete();
    dir.delete();
}` },
    26: { prompt: 'Policz łączny rozmiar plików dla każdego rozszerzenia, razem z podkatalogami. Wypisz od największego.', hint: 'Map<String, Long> i merge(rozszerzenie, rozmiar, Long::sum).', solution: imp(...F, 'util.HashMap', 'util.Map') + `static void collect(File file, Map<String, Long> sizes) {
    File[] children = file.listFiles();
    if (children != null) {
        for (File child : children) collect(child, sizes);
        return;
    }
    String name = file.getName();
    int dot = name.lastIndexOf('.');
    sizes.merge(dot > 0 ? name.substring(dot + 1) : "brak", file.length(), Long::sum);
}

public static void main(String[] args) throws IOException {
${DIR}    new File(dir, "sub").mkdir();
    Files.writeString(new File(dir, "a.txt").toPath(), "x".repeat(10));
    Files.writeString(new File(dir, "sub/b.txt").toPath(), "x".repeat(20));
    Files.writeString(new File(dir, "sub/c.log").toPath(), "x".repeat(200));
    Files.writeString(new File(dir, "README").toPath(), "x".repeat(5));
    Map<String, Long> sizes = new HashMap<>();
    collect(dir, sizes);
    sizes.entrySet().stream()
        .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
        .forEach(e -> System.out.println(e.getKey() + " " + e.getValue())); // log 200, txt 30, brak 5
    deleteAll(dir);
}${DEL}` },
    27: { prompt: 'Porównaj nazwy plików w dwóch katalogach: tylko w pierwszym, tylko w drugim, w obu. Pokaż też pliki o tej samej nazwie, ale innym rozmiarze.', hint: 'Set<String>, a na kopiach removeAll() i retainAll().', solution: imp(...F, 'util.Set', 'util.TreeSet') + `static Set<String> names(File dir) throws IOException {
    String[] names = dir.list();
    if (names == null) throw new IOException("nie mogę odczytać " + dir);
    return new TreeSet<>(Set.of(names));
}

public static void main(String[] args) throws IOException {
${DIR}    File first = new File(dir, "a"), second = new File(dir, "b");
    first.mkdir();
    second.mkdir();
    Files.writeString(new File(first, "1.txt").toPath(), "tak");
    Files.writeString(new File(first, "2.txt").toPath(), "tak");
    Files.writeString(new File(second, "2.txt").toPath(), "zmienione");
    Files.writeString(new File(second, "3.txt").toPath(), "tak");

    Set<String> onlyFirst = names(first), onlySecond = names(second), both = names(first);
    onlyFirst.removeAll(names(second));
    onlySecond.removeAll(names(first));
    both.retainAll(names(second));
    System.out.println(onlyFirst + " " + onlySecond + " " + both); // [1.txt] [3.txt] [2.txt]
    for (String name : both) {
        if (new File(first, name).length() != new File(second, name).length()) {
            System.out.println("różny rozmiar: " + name); // 2.txt
        }
    }
    deleteAll(dir);
}${DEL}` },
    28: { prompt: 'Zmień nazwy plików: spacje na _, polskie litery na zwykłe. Plik „żółty kot.txt” ma się stać „zolty_kot.txt”. Nie nadpisuj istniejących.', hint: 'Normalizer w postaci NFD oddziela kreski i ogonki od liter. Tylko ł trzeba zamienić samemu.', solution: imp(...F, 'text.Normalizer', 'util.Arrays') + `static String clean(String name) {
    return Normalizer.normalize(name, Normalizer.Form.NFD)
        .replaceAll("\\\\p{M}", "") // usuwa oddzielone kreski i ogonki
        .replace('ł', 'l').replace('Ł', 'L')
        .replace(' ', '_');
}

public static void main(String[] args) throws IOException {
${DIR}    for (String name : new String[]{"żółty kot.txt", "Łąka.txt", "Laka.txt"}) {
        new File(dir, name).createNewFile();
    }
    for (File f : dir.listFiles()) {
        String name = clean(f.getName());
        if (name.equals(f.getName())) continue;
        File target = new File(dir, name);
        if (target.exists()) System.out.println("zajęte: " + name); // Laka.txt
        else System.out.println(name + " " + f.renameTo(target));    // zolty_kot.txt true
    }
    for (File f : dir.listFiles()) f.delete();
    dir.delete();
}` },
    29: { prompt: 'Usuń wszystkie puste podkatalogi, także te, które staną się puste po usunięciu innych. Katalog główny zostaje. Zwróć liczbę usuniętych.', hint: 'Najpierw wejdź głębiej, a dopiero potem próbuj usunąć. delete() i tak nie ruszy niepustego.', solution: imp(...F) + `static int deleteEmpty(File dir) {
    int count = 0;
    File[] subs = dir.listFiles(File::isDirectory);
    if (subs == null) return 0;
    for (File sub : subs) {
        count += deleteEmpty(sub);
        if (sub.delete()) count++; // uda się tylko dla pustego
    }
    return count;
}

public static void main(String[] args) throws IOException {
${DIR}    new File(dir, "a/b/c").mkdirs();
    new File(dir, "x/y").mkdirs();
    new File(dir, "x/plik.txt").createNewFile();
    System.out.println(deleteEmpty(dir)); // 4: c, b, a, y
    System.out.println(new File(dir, "x").exists()); // true
    deleteAll(dir);
}${DEL}` },
    30: { prompt: 'Zapamiętaj stan katalogu, zmień go i wypisz pliki dodane, usunięte i zmienione. Klucz to ścieżka względem katalogu głównego, wartość to rozmiar i czas zmiany.', hint: 'Ścieżkę względną daje root.toPath().relativize(plik.toPath()). Wartość może być rekordem.', solution: imp(...F, 'util.Map', 'util.TreeMap') + `record State(long size, long modified) { }

static void snapshot(File root, File file, Map<String, State> result) {
    File[] children = file.listFiles();
    if (children != null) {
        for (File child : children) snapshot(root, child, result);
    } else {
        String path = root.toPath().relativize(file.toPath()).toString();
        result.put(path, new State(file.length(), file.lastModified()));
    }
}

public static void main(String[] args) throws IOException {
${DIR}    new File(dir, "sub").mkdir();
    Files.writeString(new File(dir, "a.txt").toPath(), "1");
    Files.writeString(new File(dir, "b.txt").toPath(), "1");
    Files.writeString(new File(dir, "sub/c.txt").toPath(), "1");
    Map<String, State> before = new TreeMap<>(), after = new TreeMap<>();
    snapshot(dir, dir, before);

    new File(dir, "a.txt").delete();
    Files.writeString(new File(dir, "sub/c.txt").toPath(), "zmiana");
    Files.writeString(new File(dir, "d.txt").toPath(), "nowy");
    snapshot(dir, dir, after);

    after.forEach((path, state) -> {
        if (!before.containsKey(path)) System.out.println("dodano " + path); // d.txt
        else if (!before.get(path).equals(state)) System.out.println("zmieniono " + path); // sub/c.txt
    });
    for (String path : before.keySet()) {
        if (!after.containsKey(path)) System.out.println("usunięto " + path); // a.txt
    }
    deleteAll(dir);
}${DEL}` },
  },
  quiz: {
    1: Q('C', 'Co przechowuje obiekt File?', ['Treść pliku', 'Otwarty strumień', 'Ścieżkę', 'Kopię pliku z dysku'], 'Dlatego nie trzeba go zamykać. Treść odczytasz przez FileReader albo Files.'),
    2: Q('C', 'new File("raport.txt") i nic więcej. Czy na dysku powstanie plik?', ['Tak, pusty', 'Tak, po zamknięciu programu', 'Nie, powstał tylko obiekt', 'Nie, poleci wyjątek'], 'Plik utworzy dopiero createNewFile() albo zapis przez FileWriter.'),
    3: Q('B', 'Podajesz ścieżkę do pliku, którego nie ma. Co zrobi new File(...)?', ['Rzuci FileNotFoundException', 'Zadziała normalnie', 'Zwróci null', 'Utworzy plik'], 'Konstruktor nie zagląda na dysk. Zrobi to exists().'),
    4: Q('A', 'Skąd pochodzi klasa File?', ['java.io', 'java.nio.file', 'java.util', 'java.lang'], 'W java.nio.file jest nowsza klasa Files, z „s” na końcu. Łatwo je pomylić przy imporcie.'),
    5: Q('A', 'Co wypisze:', ['raport.txt', 'raport', 'dane/raport.txt', 'txt'], 'getName() daje ostatni element ścieżki razem z rozszerzeniem.', M('', 'File f = new File("dane/raport.txt");\nSystem.out.println(f.getName());')),
    6: Q('A', 'Co wypisze:', ['null', 'pusty wiersz', '.', 'nazwę katalogu programu'], 'W ścieżce nie podano katalogu, a getParent() patrzy tylko na nią. Najpierw użyj getAbsoluteFile().', M('', 'System.out.println(new File("raport.txt").getParent());')),
    7: Q('A', 'new File("a.txt") bez katalogu. Gdzie Java szuka tego pliku?', ['Tam, skąd uruchomiono program', 'Obok pliku .class', 'Na pulpicie', 'Na całym dysku'], 'W IDE to zwykle katalog projektu. Sprawdzisz przez getAbsolutePath().'),
    8: Q('C', 'Chcesz utworzyć pusty plik. Co wywołasz?', ['new File("a.txt")', 'file.mkdir()', 'file.createNewFile()', 'file.exists()'], 'Wymaga obsługi IOException. mkdir() utworzyłby katalog o nazwie a.txt.'),
    9: Q('D', 'createNewFile(), a plik już jest i ma treść. Co się stanie?', ['Treść zniknie', 'Poleci wyjątek', 'Powstanie a(1).txt', 'Nic, dostaniesz false'], 'Metoda nigdy nie kasuje. FileWriter za to zacząłby plik od nowa.'),
    10: Q('A', 'Masz File katalog i nazwę "a.txt". Jak złożyć ścieżkę?', ['new File(katalog, "a.txt")', 'katalog + "a.txt"', 'katalog.add("a.txt")', 'new File("a.txt", katalog)'], 'Ukośnik wstawi się sam. Przy zwykłym plusie powstałoby „danea.txt”.'),
    11: Q('C', 'Nie ma katalogu dane, a potrzebujesz dane/raporty. Co wywołasz?', ['mkdir()', 'createNewFile()', 'mkdirs()', 'renameTo()'], 'Litera s na końcu znaczy: utwórz też katalogi po drodze.'),
    12: Q('B', 'Co wypisze:', ['true', 'false', 'wyjątek', 'null'], 'mkdir() tworzy jeden katalog, a rodzica nie ma. Zamiast wyjątku dostajesz samo false.', M('', 'File f = new File("nie_ma_takiego/raporty");\nSystem.out.println(f.mkdir());')),
    13: Q('A', 'mkdirs() zwróciło false, choć katalog jest na dysku. Czemu?', ['Już wcześniej istniał', 'Został usunięty', 'Ma za długą nazwę', 'Trzeba wywołać mkdir()'], 'true oznacza „utworzyłem”. Dlatego sprawdzaj: !d.isDirectory() && !d.mkdirs().'),
    14: Q('C', 'Czym różni się exists() od isFile()?', ['Niczym', 'exists() działa tylko na katalogi', 'isFile() dla katalogu da false', 'isFile() tworzy plik'], 'exists() odpowie true na jedno i drugie.'),
    15: Q('B', 'Ścieżka nie istnieje. Co zwrócą isFile() i isDirectory()?', ['true i false', 'false i false', 'false i true', 'wyjątek'], 'Dlatego !isFile() nie znaczy, że to katalog.'),
    16: Q('B', 'Chcesz się upewnić, że możesz wejść do katalogu i go przejrzeć. Co sprawdzić?', ['exists()', 'isDirectory()', 'isFile()', 'length() > 0'], 'exists() przepuści też zwykły plik, a dla niego listFiles() da null.'),
    17: Q('D', 'Która metoda dotyka dysku?', ['getName()', 'getParent()', 'getPath()', 'isDirectory()'], 'Pozostałe trzy tylko rozcinają napis ze ścieżką i działają nawet dla wymyślonych plików.'),
    18: Q('D', 'Nie masz prawa zapisu w katalogu, a wołasz mkdir(). Co dostaniesz?', ['AccessDeniedException', 'Pytanie o hasło', 'null', 'false'], 'Tak samo jak przy każdym innym powodzie. Files.createDirectory() podałoby przyczynę.'),
    19: Q('D', 'Istnieje dane, a wołasz mkdirs() dla dane/2026/maj. Co się stanie z dane?', ['Zostanie wyczyszczone', 'Powstanie drugi', 'Poleci wyjątek', 'Nic, zostanie jak było'], 'Dorabiane są tylko brakujące katalogi. Zawartość istniejących jest bezpieczna.'),
    20: Q('B', 'Program ma przy starcie przygotować katalog logs/app. Co jest dobre?', ['new File("logs/app").mkdir()', 'new File("logs/app").mkdirs()', 'new File("logs/app").createNewFile()', 'new File("logs/app").list()'], 'Na nowym komputerze nie będzie nawet logs, więc mkdir() by zawiodło.'),
    21: Q('B', 'listFiles() na zwykłym pliku. Co wyjdzie?', ['Pusta tablica', 'null', 'Tablica z tym plikiem', 'wyjątek'], 'Pustą tablicę dostaniesz tylko dla pustego katalogu.'),
    22: Q('C', 'Potrzebujesz rozmiarów plików z katalogu. Co wybrać?', ['list()', 'getName()', 'listFiles()', 'length()'], 'list() daje same nazwy. Na obiektach File możesz od razu wołać length().'),
    23: Q('C', 'W katalogu są 2 pliki i podkatalog z 5 plikami. Ile elementów da listFiles()?', ['2', '7', '3', '8'], 'Podkatalog to jeden element. Do środka trzeba wejść osobno.'),
    24: Q('C', 'Czemu do listFiles() można podać lambdę?', ['Bo katalog jest kolekcją', 'Bo zwraca tablicę', 'Bo FileFilter ma jedną metodę', 'Bo File jest rekordem'], 'Lambda zastępuje metodę accept(File), która zwraca true albo false.'),
    25: Q('C', 'dir.listFiles(f -> f.length() == 0). Co dostaniesz?', ['Pliki z treścią', 'Liczbę pustych plików', 'Elementy o rozmiarze 0', 'Pusty katalog'], 'Zostaje to, dla czego lambda zwróci true. Dopisz f.isFile(), by pominąć katalogi.'),
    26: Q('B', 'Chcesz tylko pliki .txt. Które wywołanie działa?', ['dir.listFiles("*.txt")', 'dir.listFiles(f -> f.getName().endsWith(".txt"))', 'dir.listFiles().endsWith(".txt")', 'dir.list(".txt")'], 'Wzoru z gwiazdką File nie zna. Zna go Files.newDirectoryStream().'),
    27: Q('A', 'Jak przejrzeć pliki we wszystkich podkatalogach?', ['Wołać metodę dla każdego podkatalogu', 'Wystarczy listFiles()', 'listFiles(true)', 'Nie da się'], 'To rekurencja: metoda, która dla katalogu wywołuje samą siebie. W nowym kodzie zrobi to Files.walk().'),
    28: Q('D', 'for (File f : new File("brak").listFiles()). Co się stanie?', ['Pętla się nie wykona', 'FileNotFoundException', 'Jeden obrót', 'NullPointerException'], 'Katalogu nie ma, więc wynik to null. Prawdziwa przyczyna to zła ścieżka.'),
    29: Q('D', 'listFiles() dla pustego katalogu. Co wyjdzie?', ['null', 'wyjątek', 'Tablica z jednym null', 'Tablica o długości 0'], 'Pętla po niej po prostu się nie wykona. null oznacza kłopot, a nie brak plików.'),
    30: Q('A', 'Na Windows pliki przychodzą alfabetycznie, a na serwerze z Linuksem nie. Co zrobić?', ['Posortować je samemu', 'Zmienić nazwy plików', 'Zgłosić błąd Javy', 'Użyć list()'], 'Kolejność zależy od systemu. Wystarczy Arrays.sort(files).'),
    31: Q('D', 'Skąd wiadomo, że renameTo() się udało?', ['Zmieni się getName()', 'Zwróci nowy File', 'Nie poleci wyjątek', 'Zwróci true'], 'Wyjątku nie będzie nigdy, więc jego brak nic nie znaczy.'),
    32: Q('A', 'a.renameTo(new File("archiwum/a.txt")). Co się stanie, gdy archiwum istnieje?', ['Plik zostanie tam przeniesiony', 'Powstanie kopia', 'Zmieni się tylko nazwa', 'Powstanie skrót'], 'Nowa nazwa to cała ścieżka, więc zmiana nazwy i przeniesienie to to samo.'),
    33: Q('A', 'Przenosisz plik z dysku C na D i renameTo() daje false. Co lepsze?', ['Files.move()', 'delete()', 'renameTo() w pętli', 'mkdirs()'], 'renameTo() może nie umieć przejść między dyskami. Files.move() skopiuje plik i usunie stary.'),
    34: Q('A', 'Gdzie trafia plik po delete()?', ['Nigdzie, znika', 'Do kosza', 'Do katalogu tymczasowego', 'Do pliku .bak'], 'Nie ma cofania. Kosz obsługuje dopiero Desktop.moveToTrash().'),
    35: Q('D', 'delete() na katalogu z jednym plikiem. Co się stanie?', ['Usunie oba', 'Usunie tylko plik', 'Poleci wyjątek', 'Nic nie usunie, zwróci false'], 'To dobre zabezpieczenie. Najpierw usuń zawartość.'),
    36: Q('A', 'Jak usunąć katalog razem z zawartością?', ['Najpierw to, co w środku, potem katalog', 'delete() dwa razy', 'Najpierw katalog, potem środek', 'deleteAll() z klasy File'], 'Klasa File nie ma gotowej metody. Piszesz krótką metodę, która wywołuje samą siebie.'),
    37: Q('B', 'Co wypisze:', ['b.txt', 'a.txt', 'null', 'wyjątek'], 'File to niezmienny opis ścieżki. Obiekt a nadal mówi a.txt, choć takiego pliku już nie ma.', M('', 'File a = File.createTempFile("test", "a.txt");\nFile b = new File(a.getPath().replace("a.txt", "b.txt"));\na.renameTo(b);\nString nazwa = a.getName();\nSystem.out.println(nazwa.substring(nazwa.length() - 5));\nb.delete();')),
    38: Q('D', 'renameTo() na nazwę, która już istnieje. Co się stanie?', ['Zawsze nadpisze', 'Zawsze poleci wyjątek', 'Powstanie druga kopia', 'Zależy od systemu'], 'Linux nadpisze plik, a Windows zwróci false. Sprawdź wcześniej exists() albo użyj Files.move().'),
    39: Q('C', 'Zmieniasz nazwę pliku, którego nie ma. Co zwróci renameTo()?', ['true', 'null', 'false', 'wyjątek'], 'Wygląda to identycznie jak brak praw albo zajęta nazwa.'),
    40: Q('A', 'Który zapis nie przeoczy nieudanego usunięcia?', ['if (!f.delete()) log(f)', 'f.delete()', 'try { f.delete(); } catch (IOException e) { }', 'f.delete(); f.delete();'], 'Trzeci nawet się nie skompiluje, bo delete() nie rzuca IOException.'),
    41: Q('A', 'length() zwróciło 2048. Co to znaczy?', ['2048 bajtów', '2048 znaków', '2048 wierszy', '2048 kilobajtów'], 'To 2 KB. W UTF-8 polska litera zajmuje dwa bajty, więc znaków może być mniej.'),
    42: Q('D', 'Katalog ma w środku 5 GB plików. Co zwróci jego length()?', ['5 GB', 'Liczbę plików', 'Zawsze 0', 'Coś, co nie jest sumą plików'], 'Na Windows bywa to np. 4096. Sumę musisz policzyć sam.'),
    43: Q('C', 'lastModified() zwraca dużą liczbę. Co to?', ['Liczba zmian', 'Rozmiar przed zmianą', 'Milisekundy od 1970 roku', 'Sekundy od uruchomienia'], 'Na datę zamienisz ją przez Instant.ofEpochMilli(). 0 zwykle znaczy, że pliku nie ma.'),
    44: Q('A', 'Test ma sprawdzić usuwanie plików starszych niż tydzień. Jak go przygotować?', ['Ustawić datę przez setLastModified()', 'Poczekać tydzień', 'Zmienić nazwę pliku', 'Wywołać lastModified(7)'], 'Data pliku to zwykła zapisana wartość, więc nie jest dowodem, kiedy powstał.'),
    45: Q('C', 'int rozmiar = (int) plik.length(). Kiedy to zawiedzie?', ['Nigdy', 'Dla pustego pliku', 'Dla pliku większego niż ok. 2 GB', 'Dla pliku tekstowego'], 'int kończy się na 2147483647. Dlatego length() zwraca long.'),
    46: Q('B', 'length() zwróciło 0. Co z tego wynika?', ['Plik na pewno jest pusty', 'Plik jest pusty albo go nie ma', 'Plik jest uszkodzony', 'Plik jest katalogiem'], 'Żeby odróżnić te przypadki, sprawdź exists().'),
    47: Q('B', 'Jak posortować pliki od najmniejszego?', ['Arrays.sort(files)', 'Arrays.sort(files, Comparator.comparingLong(File::length))', 'files.sort()', 'Collections.sort(files)'], 'Pierwszy zapis sortuje po ścieżce. Kolejność odwrócisz, dopisując .reversed().'),
    48: Q('A', 'Dwa pliki mają ten sam rozmiar. Czy są identyczne?', ['Niekoniecznie', 'Tak, zawsze', 'Tak, jeśli to teksty', 'Nie, nigdy'], '„kot” i „las” mają po 3 bajty. Treść porówna Files.mismatch().'),
    49: Q('A', 'Co wypisze:', ['true', 'false', 'wyjątek', '2592000000'], 'Mnożenie na int przekracza zakres i wychodzi liczba ujemna. Napisz 30L.', M('', 'long dni30 = 30 * 24 * 60 * 60 * 1000;\nSystem.out.println(dni30 < 0);')),
    50: Q('B', 'Ktoś wpisał sprzątanie plików z błędem z int i limit wyszedł w przyszłości. Co się stanie?', ['Nic nie zostanie usunięte', 'Usunie także nowe pliki', 'Program się nie skompiluje', 'Usunie tylko puste'], 'Każdy plik jest starszy niż jutro. Najpierw wypisz listę, a dopiero potem dodaj delete().'),
    51: Q('A', 'Kiedy metoda chodząca po drzewie katalogów ma się zatrzymać?', ['Gdy trafi na zwykły plik', 'Po 10 poziomach', 'Gdy trafi na katalog', 'Nigdy'], 'Plik nie ma dzieci, więc nie ma dokąd iść dalej.'),
    52: Q('C', 'Metoda usuwa katalog, a potem to, co w środku. Co wyjdzie?', ['Wszystko zniknie', 'Zniknie tylko katalog', 'Katalog zostanie, pusty', 'StackOverflowError'], 'Pierwsze delete() zwróci false, bo katalog był pełny. Odwróć kolejność.'),
    53: Q('D', 'Program przegląda cały dysk C i nagle rzuca NullPointerException. Co jest prawdopodobne?', ['Dysk jest pusty', 'Za mało pamięci', 'Plik bez nazwy', 'Katalog bez prawa odczytu'], 'Dla takiego katalogu listFiles() daje null. Sprawdź to i idź dalej.'),
    54: Q('C', 'Metoda liczy rozmiar katalogu. Jaki typ sumy?', ['int', 'short', 'long', 'String'], 'Kilka filmów wystarczy, by przekroczyć zakres int.'),
    55: Q('A', 'if (f.isDirectory()) wejdz(f); else suma += f.length(); Co robi else?', ['Dodaje rozmiar zwykłego pliku', 'Usuwa plik', 'Pomija plik', 'Wchodzi do pliku'], 'Katalogi dają wejście głębiej, a pliki dokładają się do wyniku.'),
    56: Q('B', 'pokaz(File f, int poziom). Do czego służy drugi parametr?', ['Do liczenia plików', 'Do szerokości wcięcia', 'Do wyboru dysku', 'Do sortowania'], 'Przy wejściu głębiej przekazujesz poziom + 1 i wypisujesz więcej spacji.'),
    57: Q('D', 'a zawiera tylko pusty katalog b. Chcesz usunąć wszystkie puste katalogi. Od czego zacząć?', ['Od a', 'Bez różnicy', 'Od obu naraz', 'Od b'], 'a stanie się pusty dopiero wtedy, gdy b zniknie.'),
    58: Q('D', 'Szukasz takich samych zdjęć wśród 10 tysięcy. Co porównać najpierw?', ['Treść', 'Nazwy', 'Daty', 'Rozmiary'], 'Rozmiar odczytasz bez otwierania pliku. Treść sprawdzaj tylko przy równych.'),
    59: Q('D', 'W katalogu jest dowiązanie, które prowadzi do katalogu wyżej. Co grozi metodzie z listFiles()?', ['Pominie wszystkie pliki', 'Usunie dowiązanie', 'Nic', 'Będzie chodzić w kółko'], 'File idzie za dowiązaniem jak za zwykłym katalogiem. Files.walk() domyślnie tego nie robi.'),
    60: Q('B', 'Program dzieli pliki według rozszerzeń i sam tworzy podkatalog txt. Czemu w pętli jest isFile()?', ['Żeby działało szybciej', 'Żeby nie przenosić podkatalogów', 'Żeby pominąć puste pliki', 'Żeby posortować pliki'], 'Bez tego przy drugim uruchomieniu próbowałby przenieść także katalog txt.'),
    61: Q('D', 'Piszesz nowy program na Javie 25. Czego użyć do plików?', ['File', 'Tylko FileInputStream', 'File i Path naraz', 'Path i Files'], 'Są w Javie od wersji 7 i po błędzie mówią, co poszło źle.'),
    62: Q('C', 'Plik się nie usunął. Czemu Files.delete() pomoże bardziej niż file.delete()?', ['Usunie go siłą', 'Spróbuje trzy razy', 'Rzuci wyjątek z przyczyną', 'Przeniesie go do kosza'], 'Zobaczysz np. DirectoryNotEmptyException albo NoSuchFileException.'),
    63: Q('D', 'Czy trzeba zamienić File na Path w całym starym projekcie?', ['Tak, File zostało usunięte', 'Tak, File się nie kompiluje', 'Nie, bo Path jest wolniejszy', 'Nie, File nadal działa'], 'Klasa nie jest nawet oznaczona jako przestarzała. Zmieniaj przy okazji innych poprawek.'),
    64: Q('C', 'deleteAll(File) trafia na dowiązanie do katalogu ze zdjęciami. Co może zrobić?', ['Pominie je', 'Zmieni nazwy zdjęć', 'Usunie zdjęcia', 'Rzuci wyjątek'], 'listFiles() pokazuje pliki z miejsca, na które wskazuje dowiązanie. Files.walk() domyślnie za nim nie idzie.'),
    65: Q('D', 'Masz File, a metoda chce Path. Co wywołasz?', ['new Path(file)', '(Path) file', 'file.path()', 'file.toPath()'], 'Rzutowanie nie zadziała, bo to dwa różne typy.'),
    66: Q('D', 'Stara biblioteka wymaga File, a ty masz Path. Co zrobisz?', ['new File(path)', '(File) path', 'Zmienisz bibliotekę', 'path.toFile()'], 'Dzięki temu w swoim kodzie możesz używać samego Path.'),
    67: Q('C', 'Gdzie wciąż często spotkasz File?', ['W bazach danych', 'W stronach HTML', 'W starszym kodzie i oknach wyboru pliku', 'W plikach JSON'], 'JFileChooser zwraca File, a wiele bibliotek nadal go przyjmuje.'),
    68: Q('B', 'if (f.exists()) { czytaj(f); }. Czy odczyt na pewno się uda?', ['Tak, plik istnieje', 'Nie, plik może zniknąć po sprawdzeniu', 'Tak, exists() blokuje plik', 'Nie, exists() go zamyka'], 'Inny program może go w tym czasie usunąć. Wyjątek i tak trzeba obsłużyć.'),
    69: Q('A', 'Której metody nie ma w klasie File?', ['readString()', 'length()', 'delete()', 'getName()'], 'Treść odczyta Files.readString(file.toPath()).'),
    70: Q('B', 'Twój plik jest otwarty w innym programie na Windows. Co zwykle da delete()?', ['true', 'false', 'null', 'wyjątek'], 'Plik zostaje. Tak samo bywa, gdy sam nie zamknąłeś strumienia.'),
    71: Q('B', 'Co wypisze:', ['tar.gz', 'gz', '.gz', 'arch.tar'], 'lastIndexOf() znajduje ostatnią kropkę, a + 1 ją pomija.', M('', 'String nazwa = "arch.tar.gz";\nSystem.out.println(nazwa.substring(nazwa.lastIndexOf(\'.\') + 1));')),
    72: Q('D', 'Co wypisze:', ['pusty wiersz', 'null', 'wyjątek', 'README'], 'Bez kropki lastIndexOf() daje -1, więc substring(0) zwraca całą nazwę. Sprawdź to wcześniej.', M('', 'String nazwa = "README";\nSystem.out.println(nazwa.substring(nazwa.lastIndexOf(\'.\') + 1));')),
    73: Q('A', 'Porządkujesz pliki według rozszerzeń. Jaka kolejność?', ['Rozszerzenie, katalog, przeniesienie', 'Przeniesienie, katalog, rozszerzenie', 'Katalog, usunięcie, rozszerzenie', 'Przeniesienie, rozszerzenie, katalog'], 'Do katalogu, którego nie ma, renameTo() nie przeniesie.'),
    74: Q('C', 'Co jest nie tak z nazwą .gitignore i warunkiem lastIndexOf(\'.\') >= 0?', ['Nazwa jest za krótka', 'Kropka jest zabroniona', 'Uzna gitignore za rozszerzenie', 'Zwróci -1'], 'Kropka na początku oznacza plik ukryty na Linuksie. Warunek > 0 to załatwia.'),
    75: Q('B', 'Kopia zapasowa ma pliki, których nie ma już w oryginale. Jak je znaleźć?', ['Porównać rozmiary katalogów', 'Od nazw z kopii odjąć nazwy z oryginału', 'Usunąć kopię', 'Posortować oba katalogi'], 'Zbiór Set i removeAll() zrobią to w dwóch liniach.'),
    76: Q('A', 'Liczysz, ile miejsca zajmują pliki każdego rodzaju. W czym trzymać wynik?', ['Map<String, Long>', 'List<File>', 'Set<String>', 'long[]'], 'Klucz to rozszerzenie, a wartość to suma bajtów.'),
    77: Q('C', 'Jak dodać rozmiar do sumy w mapie, gdy klucza może jeszcze nie być?', ['put(k, n)', 'get(k) + n', 'merge(k, n, Long::sum)', 'remove(k)'], 'Dla nowego klucza wpisze n, a dla istniejącego doda. put() skasowałoby poprzednią sumę.'),
    78: Q('B', 'Chcesz wpisy mapy od największej wartości. Czego użyć po .sorted( ?', ['Map.Entry.comparingByKey()', 'Map.Entry.<String, Long>comparingByValue().reversed()', 'Comparator.naturalOrder()', 'Long::compare'], 'Typy w nawiasach ostrych są potrzebne, bo przy reversed() kompilator sam ich nie zgadnie.'),
    79: Q('A', 'Program usuwa z nazw wszystkie znaki poza literami. „foto.jpg” zmienia się w „fotojpg”. Co się popsuło?', ['Zniknęło rozszerzenie', 'Zmieniła się treść', 'Zmienił się rozmiar', 'Nic'], 'Treść jest cała, ale system nie wie, czym otworzyć plik. Czyść samą nazwę przed ostatnią kropką.'),
    80: Q('D', 'Po usunięciu spacji „a b.txt” i „ab.txt” mają tę samą nazwę. Co zrobić?', ['Nadpisać starszy', 'Usunąć oba', 'Nic, Java sobie poradzi', 'Sprawdzić exists() przed zmianą'], 'Na Linuksie renameTo() po cichu skasowałoby drugi plik.'),
    81: Q('D', 'Po co kopia .bak przed zapisem ustawień?', ['Żeby plik był mniejszy', 'Żeby zapis był szybszy', 'Bo wymaga tego Java', 'Żeby dało się wrócić po nieudanym zapisie'], 'FileWriter zaczyna od skasowania starej treści. Przerwany zapis zostawia pół pliku.'),
    82: Q('B', 'Czym najprościej skopiować plik do .bak?', ['file.copy()', 'Files.copy()', 'renameTo()', 'createNewFile()'], 'W klasie File nie ma kopiowania. Dodaj REPLACE_EXISTING, jeśli kopia już może być.'),
    83: Q('C', 'Kopia .bak się nie udała. Co powinna zrobić metoda zapisu?', ['Zapisać mimo to', 'Usunąć oryginał', 'Przerwać i zgłosić błąd', 'Zapisać dwa razy'], 'Inaczej stracisz jedyną dobrą wersję, a po to właśnie robi się kopię.'),
    84: Q('C', 'Pierwszy raz uruchamiasz program, który usuwa stare pliki. Co zrobić najpierw?', ['Uruchomić na całym dysku', 'Wyłączyć komunikaty', 'Wypisać listę bez usuwania', 'Usunąć je ręcznie'], 'delete() omija kosz, więc pomyłki nie cofniesz.'),
    85: Q('B', 'Jak bezpiecznie zapisać „30 dni” w milisekundach?', ['30 * 24 * 60 * 60 * 1000', 'Duration.ofDays(30).toMillis()', '30 * 1000', '(long) (30 * 24 * 60 * 60 * 1000)'], 'W ostatnim zapisie mnożenie przepełnia int jeszcze przed zamianą na long.'),
    86: Q('B', 'Dwa filmy mają różne rozmiary. Czy trzeba czytać ich treść, by wiedzieć, że się różnią?', ['Tak, zawsze', 'Nie, to już pewne', 'Tak, pierwszy megabajt', 'Nie, wystarczą nazwy'], 'Równy rozmiar niczego nie dowodzi, ale różny rozstrzyga sprawę od razu.'),
    87: Q('D', 'new FileWriter(new File("brak/a.txt")) i nie ma katalogu brak. Co się stanie?', ['Katalog powstanie sam', 'Plik trafi obok', 'Nic, zapis zniknie', 'FileNotFoundException'], 'FileWriter tworzy plik, ale nie katalog. Wcześniej wywołaj getParentFile().mkdirs().'),
    88: Q('B', 'Program zapisuje do "C:/temp/a.txt". Kolega ma Linuksa. Co lepsze?', ['"D:/temp/a.txt"', 'File.createTempFile("dane", ".txt")', '"C:\\\\temp\\\\a.txt"', '"/temp/a.txt"'], 'Java sama wybierze katalog tymczasowy danego systemu i wolną nazwę.'),
    89: Q('C', 'File.createTempFile() tworzy plik tymczasowy. Kto go usunie?', ['Java, zaraz po zamknięciu', 'Windows po godzinie', 'Ty', 'Nikt nie może'], 'Wywołaj delete() w finally. deleteOnExit() też działa, ale dopiero na końcu programu.'),
    90: Q('B', 'Porównujesz zawartość projektu na dwóch komputerach. Jakie ścieżki zapisać?', ['Pełne, np. C:/Users/Ala/app/a.txt', 'Względem katalogu projektu', 'Same nazwy plików', 'Losowe numery'], 'Pełne będą różne, a w samych nazwach pomylą się dwa pliki a.txt z różnych katalogów.'),
    91: Q('B', 'Czym jest File.separator na Windows?', ['Zwykłym ukośnikiem /', 'Odwrotnym ukośnikiem \\', 'Średnikiem', 'Dwukropkiem'], 'Na Linuksie to /. Windows w Javie rozumie też /, więc zapis "dane/a.txt" działa wszędzie.'),
    92: Q('B', 'Czemu new File(katalog, "a.txt") jest lepsze niż katalog + "\\\\a.txt"?', ['Jest szybsze', 'Zadziała też na Linuksie', 'Sprawdza, czy plik istnieje', 'Tworzy katalog'], 'Na Linuksie odwrotny ukośnik jest zwykłym znakiem w nazwie, a nie granicą katalogu.'),
    93: Q('A', 'Co wypisze:', ['true false', 'true true', 'false false', 'false true'], 'equals() porównuje zapis ścieżki. Pełna i krótka różnią się napisem, choć prowadzą w to samo miejsce.', M('', 'File a = new File("a.txt");\nSystem.out.print(a.equals(new File("a.txt")) + " ");\nSystem.out.println(a.equals(a.getAbsoluteFile()));')),
    94: Q('A', 'Arrays.sort(files) bez komparatora. Co się stanie?', ['Posortuje po ścieżce', 'Posortuje po rozmiarze', 'Poleci wyjątek', 'Posortuje po dacie'], 'File ma naturalną kolejność. Na Windows nie zwraca ona uwagi na wielkość liter.'),
    95: Q('C', 'Co wypisze:', ['true true', 'false false', 'true false', 'false true'], 'exists() pyta dysk przy każdym wywołaniu. Obiekt niczego nie zapamiętuje.', M('', 'File f = File.createTempFile("test", ".txt");\nSystem.out.print(f.exists() + " ");\nf.delete();\nSystem.out.println(f.exists());')),
    96: Q('C', 'canWrite() dla pliku, którego nie ma. Co zwróci?', ['true', 'wyjątek', 'false', 'null'], 'To nie znaczy, że nie da się go utworzyć. Sprawdź prawa katalogu albo po prostu spróbuj zapisać.'),
    97: Q('D', 'canRead() zwraca false. Co na pewno wiesz?', ['Plik jest pusty', 'Plik jest uszkodzony', 'Nie masz do niego praw', 'Teraz go nie odczytasz'], 'Może nie mieć praw albo w ogóle nie istnieć. exists() pomoże to rozróżnić.'),
    98: Q('D', 'Czym różni się list() od listFiles()?', ['list() sortuje', 'list() wchodzi w podkatalogi', 'list() nigdy nie daje null', 'list() daje same nazwy'], 'Z nazwy trzeba jeszcze zrobić new File(katalog, nazwa), żeby zapytać o rozmiar.'),
    99: Q('C', 'Program działał na Windows, a na Linuksie nie widzi pliku „Dane.txt”. Na dysku jest „dane.txt”. Czemu?', ['Linux nie zna .txt', 'Plik jest za stary', 'Linux rozróżnia wielkość liter', 'Trzeba użyć getName()'], 'Na Linuksie to dwa różne pliki. Pilnuj jednej pisowni, najlepiej małymi literami.'),
    100: Q('D', 'Trzy zadania: sprawdzić, czy plik jest, odczytać tekst, nowy kod z dobrymi błędami. Co do czego?', ['Scanner, File, FileWriter', 'File do wszystkich', 'FileReader, File, PrintWriter', 'exists(), FileReader, Files'], 'File pyta o plik, strumienie czytają treść, a Files robi jedno i drugie i podaje przyczynę błędu.'),
  },
  grafiki: [
    { plik: 'q-dysk', pytania: [1, 2, 3, 17, 37, 95], svg: ['warstwy', { title: 'new File("a.txt"). Co pyta dysk?',
      alt: 'Konstruktor i getName nie dotykają dysku, exists i length pytają, delete zmienia.',
      rows: [{ name: 'new File("a.txt")', desc: 'zapamiętuje ścieżkę', tag: 'nie dotyka', tone: 'net' }, { name: 'getName()', desc: 'rozcina napis', tag: 'nie dotyka', tone: 'net' }, { name: 'exists(), length()', desc: 'za każdym razem od nowa', tag: 'pyta', tone: 'host' }, { name: 'delete(), mkdir()', desc: 'zmieniają pliki', tag: 'zmienia', tone: 'no' }], note: 'Dlatego File może opisywać plik, którego nie ma.' }] },
    { plik: 'q-listfiles', pytania: [16, 21, 28, 29, 53], svg: ['warstwy', { title: 'Co zwróci listFiles()?',
      alt: 'Katalog z plikami daje tablicę, pusty tablicę o długości 0, plik, brak ścieżki i brak praw dają null.',
      rows: [{ name: 'katalog, 3 pliki', desc: 'tablica', tag: 'File[3]', tone: 'ok' }, { name: 'pusty katalog', desc: 'pusta tablica', tag: 'File[0]', tone: 'ok' }, { name: 'zwykły plik', desc: 'nie ma czego wypisać', tag: 'null', tone: 'no' }, { name: 'nie ma ścieżki', desc: 'to samo, gdy brak praw', tag: 'null', tone: 'no' }], note: 'Zanim zaczniesz pętlę, sprawdź, czy wynik nie jest null.' }] },
    { plik: 'q-kolejnosc', pytania: [35, 36, 52, 57], svg: ['przeplyw', { title: 'Usuwanie katalogu a z zawartością',
      alt: 'Najpierw plik a/b/x.txt, potem katalog a/b, na końcu a.',
      steps: [{ code: 'a/b/x.txt', lines: ['najpierw', 'plik'], tone: 'ok' }, { code: 'a/b', lines: ['teraz już', 'pusty'], tone: 'ok' }, { code: 'a', lines: ['na końcu', 'katalog główny'], tone: 'ok' }],
      note: 'W odwrotnej kolejności delete() zwróci false, bo katalog nie jest pusty.' }] },
    { plik: 'q-rename', pytania: [31, 32, 33, 38, 39, 80], svg: ['warstwy', { title: 'Co zrobi renameTo()?',
      alt: 'Wolna nazwa daje true, brak pliku false, zajęta nazwa zależy od systemu.',
      rows: [{ name: 'nazwa jest wolna', desc: 'zmienia lub przenosi', tag: 'true', tone: 'ok' }, { name: 'nie ma pliku', desc: 'nie ma czego zmieniać', tag: 'false', tone: 'no' }, { name: 'nazwa zajęta', desc: 'Windows zostawia oba pliki', tag: 'false', tone: 'host' }, { name: 'nazwa zajęta', desc: 'Linux kasuje stary plik', tag: 'true', tone: 'vio' }], note: 'Files.move() bez dodatkowych opcji rzuci w takiej sytuacji wyjątek.' }] },
    { plik: 'q-int', pytania: [49, 50, 85], svg: ['warstwy', { title: '30 dni w milisekundach',
      alt: 'Mnożenie na int daje -1702967296, na long 2592000000.',
      rows: [{ name: 'największy int', desc: 'granica', tag: '2147483647', tone: 'net' }, { name: '30 * 24 * ...', desc: 'liczone jako int, przekręca się', tag: '-1702967296', tone: 'no' }, { name: '30L * 24 * ...', desc: 'liczone jako long', tag: '2592000000', tone: 'ok' }], note: 'Typ zmiennej po lewej nie pomaga. Liczy się typ liczb w mnożeniu.' }] },
    { plik: 'q-sciezka', pytania: [5, 6, 7, 10], svg: ['warstwy', { title: 'new File("dane/raport.txt")',
      alt: 'getName raport.txt, getParent dane, getAbsolutePath pełna ścieżka od katalogu programu.',
      rows: [{ name: 'getName()', desc: 'ostatni element', tag: 'raport.txt', tone: 'ok' }, { name: 'getParent()', desc: 'to, co przed nim', tag: 'dane', tone: 'host' }, { name: 'getAbsolutePath()', desc: 'katalog, z którego ruszył program, i cała ścieżka', tag: 'C:\\...', tone: 'net' }], note: 'Dla new File("raport.txt") getParent() zwróci null.' }] },
  ],
};
