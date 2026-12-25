// 04/24 ZIP
const R = String.raw;
const ZO = 'java.util.zip.ZipOutputStream', ZI = 'java.util.zip.ZipInputStream', ZE = 'java.util.zip.ZipEntry', ZF = 'java.util.zip.ZipFile', ZX = 'java.util.zip.ZipException';
const LI = 'java.util.List', MA = 'java.util.Map', LHM = 'java.util.LinkedHashMap', FI = 'java.nio.file.Files', PA = 'java.nio.file.Path', IOE = 'java.io.IOException', BI = 'java.io.ByteArrayInputStream', BO = 'java.io.ByteArrayOutputStream', CS = 'java.nio.charset.StandardCharsets', STR = 'java.util.stream.Stream';
const imp = (...n) => [...new Set(n)].sort().map(x => `import ${x};\n`).join('') + '\n';
const main = (body, wyj = 'IOException') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
// zip z mapy nazwa -> tekst
const ZIP = `static void zip(Path file, Map<String, String> entries) throws IOException {
    try (ZipOutputStream out = new ZipOutputStream(Files.newOutputStream(file))) {
        for (Map.Entry<String, String> entry : entries.entrySet()) {
            out.putNextEntry(new ZipEntry(entry.getKey()));
            out.write(entry.getValue().getBytes(StandardCharsets.UTF_8));
            out.closeEntry();
        }
    }
}

`;
const READ = `static Map<String, String> read(Path file) throws IOException {
    Map<String, String> entries = new LinkedHashMap<>();
    try (ZipInputStream in = new ZipInputStream(Files.newInputStream(file))) {
        ZipEntry entry;
        while ((entry = in.getNextEntry()) != null) {
            entries.put(entry.getName(), new String(in.readAllBytes(), StandardCharsets.UTF_8));
        }
    }
    return entries;
}

`;
const ZIPDIR = `static void zipDir(Path dir, Path file) throws IOException {
    try (Stream<Path> paths = Files.walk(dir);
         ZipOutputStream out = new ZipOutputStream(Files.newOutputStream(file))) {
        for (Path path : paths.filter(Files::isRegularFile).sorted().toList()) {
            String name = dir.relativize(path).toString().replace('\\\\', '/'); // w ZIP-ie zawsze /
            out.putNextEntry(new ZipEntry(name));
            Files.copy(path, out);
            out.closeEntry();
        }
    }
}

`;
const UNZIP = `static void unzip(Path file, Path targetDir) throws IOException {
    Path root = targetDir.toAbsolutePath().normalize();
    try (ZipInputStream in = new ZipInputStream(Files.newInputStream(file))) {
        ZipEntry entry;
        while ((entry = in.getNextEntry()) != null) {
            Path target = root.resolve(entry.getName()).normalize();
            if (!target.startsWith(root)) throw new IOException("wpis poza katalogiem: " + entry.getName());
            if (entry.isDirectory()) {
                Files.createDirectories(target);
            } else {
                Files.createDirectories(target.getParent());
                Files.copy(in, target);
            }
        }
    }
}

`;
const DEL = `static void deleteTree(Path dir) throws IOException {
    try (Stream<Path> paths = Files.walk(dir)) {
        for (Path path : paths.sorted(Comparator.reverseOrder()).toList()) Files.delete(path); // najpierw zawartość
    }
}

`;
const CMP = 'java.util.Comparator';
const B1 = [ZO, ZE, MA, FI, PA, IOE, CS], B2 = [...B1, ZI, LHM];
const M = (klasy, main) => 'import java.io.*;\nimport java.nio.file.*;\nimport java.util.*;\nimport java.util.zip.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const PACK = `static byte[] pack(String... names) throws IOException {
    ByteArrayOutputStream bytes = new ByteArrayOutputStream();
    try (ZipOutputStream out = new ZipOutputStream(bytes)) {
        for (String name : names) {
            out.putNextEntry(new ZipEntry(name));
            out.write(name.getBytes());
        }
    }
    return bytes.toByteArray();
}`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Java potrafi tworzyć i czytać archiwa ZIP bez dodatkowych bibliotek. Spakujesz katalog, rozpakujesz go z powrotem i zobaczysz, czemu cudze archiwum może zapisać plik w miejscu, którego się nie spodziewasz.' },
    { naglowek: 'Czym jest ZipOutputStream/ZipInputStream — i czym NIE są', nowyNaglowek: 'Klasy z java.util.zip', tekst: 'ZIP łączy wiele plików w jeden i każdy z nich kompresuje. Jeden plik w środku to wpis, czyli `ZipEntry`.\n- `ZipOutputStream` tworzy archiwum,\n- `ZipInputStream` czyta je po kolei od początku,\n- `ZipFile` otwiera plik z dysku i od razu znajduje wpis po nazwie.\n\nGZIP to coś innego: kompresuje jeden strumień i nie zna nazw plików w środku.' },
    { naglowek: 'ZIP jako walizka z przegródkami', nowyNaglowek: 'Walizka z woreczkami', tekst: 'Archiwum to walizka, a każdy plik leży w osobnym, podpisanym woreczku. Otwierasz woreczek, wkładasz rzeczy, zamykasz i bierzesz następny. Dwóch naraz nie wypełnisz.' },
    { naglowek: 'Protokół tworzenia archiwum: jeden wpis na raz', nowyNaglowek: 'Trzy kroki dla każdego pliku', tekst: 'Kolejność jest zawsze ta sama. `write()` bez otwartego wpisu rzuci `ZipException`:', kod: `out.putNextEntry(new ZipEntry("notatka.txt")); // otwórz wpis
out.write(bytes);                             // zapisz zawartość
out.closeEntry();                             // zamknij wpis`, grafika: { plik: 'zapis', svg: ['przeplyw', { title: 'Zapis dwóch plików do archiwum',
      alt: 'putNextEntry, write, closeEntry, powtórzone dla drugiego pliku, na końcu close zapisuje spis treści.',
      steps: [{ code: 'putNextEntry', lines: ['otwiera', 'a.txt'], tone: 'net' }, { code: 'write()', lines: ['zawartość', 'a.txt'], tone: 'host' }, { code: 'closeEntry', lines: ['koniec', 'a.txt'], tone: 'net' }, { code: 'znowu 3 kroki', lines: ['dla b.txt'], tone: 'vio' }, { code: 'close()', lines: ['spis plików', 'na końcu'], tone: 'ok' }],
      note: 'Bez close() archiwum nie ma spisu i większość programów go nie otworzy.' }] } },
    { naglowek: 'Tworzenie prostego archiwum', nowyNaglowek: 'Pierwsze archiwum', tekst: 'Ukośnik w nazwie tworzy katalog wewnątrz archiwum:', kod: `try (ZipOutputStream out = new ZipOutputStream(Files.newOutputStream(Path.of("paczka.zip")))) {
    out.putNextEntry(new ZipEntry("docs/notatka.txt"));
    out.write("Treść notatki".getBytes(StandardCharsets.UTF_8));
    out.closeEntry();
}` },
    { naglowek: 'Praktyczny przypadek: odczyt i wypisanie zawartości archiwum', nowyNaglowek: 'Praktyka: odczyt archiwum', tekst: '`getNextEntry()` przechodzi do następnego pliku, a na końcu zwraca `null`. `readAllBytes()` czyta tylko bieżący wpis:', kod: `try (ZipInputStream in = new ZipInputStream(Files.newInputStream(file))) {
    ZipEntry entry;
    while ((entry = in.getNextEntry()) != null) {
        byte[] content = in.readAllBytes();
        System.out.println(entry.getName() + ": " + content.length + " B");
    }
}` },
    { naglowek: 'Co dzieje się przy rozpakowywaniu archiwum na dysk', nowyNaglowek: 'Rozpakowanie na dysk', tekst: '1. Weź następny wpis.\n2. Połącz katalog docelowy z nazwą wpisu i uprość ścieżkę przez `normalize()`.\n3. Sprawdź, czy wynik nadal leży w katalogu docelowym.\n4. Utwórz brakujące katalogi. Java nie zrobi tego sama.\n5. Skopiuj zawartość: `Files.copy(in, target)`.', grafika: { plik: 'slip', svg: ['warstwy', { title: 'Rozpakowanie do katalogu /dane/cel',
      alt: 'a.txt i docs/b.txt trafiają do środka. ../../etc/x wychodzi poza katalog i trzeba je odrzucić.',
      rows: [{ name: 'a.txt', desc: '/dane/cel/a.txt', tag: 'w środku', tone: 'ok' }, { name: 'docs/b.txt', desc: '/dane/cel/docs/b.txt', tag: 'w środku', tone: 'ok' }, { name: 'docs/../a.txt', desc: '/dane/cel/a.txt', tag: 'w środku', tone: 'ok' }, { name: '../../etc/x', desc: '/etc/x', tag: 'odrzuć', tone: 'no' }], note: 'Najpierw normalize(), dopiero potem startsWith().' }] } },
    { naglowek: 'Ścieżki wpisów zawsze używają / (nawet na Windows)', nowyNaglowek: 'W nazwach zawsze ukośnik /', tekst: 'Na Windowsie `path.toString()` daje `docs\\b.txt`. Taka nazwa wpisu na innym systemie utworzy jeden dziwny plik zamiast katalogu. Zamień znak: `name.replace(\'\\\\\', \'/\')`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Pobieranie wielu plików jednym przyciskiem.\n- Kopie zapasowe i wysyłanie dzienników do pomocy technicznej.\n- Pliki `.jar`, `.docx` i `.xlsx`: to też archiwa ZIP.\n- Przyjmowanie paczek od użytkowników, gdzie trzeba uważać.' },
    { naglowek: 'Pułapka: Zip Slip — zagrożenie bezpieczeństwa przy rozpakowywaniu', nowyNaglowek: 'Pułapki cudzych archiwów', tekst: '- Zip Slip: wpis nazywa się `../../plik` i po rozpakowaniu ląduje poza twoim katalogiem. Może nadpisać np. konfigurację programu.\n- Bomba ZIP: mały plik zamienia się w gigabajty. 10 MB samych zer mieści się w 10 KB archiwum.\n- `entry.getSize()` to tylko deklaracja autora, a przy czytaniu strumieniem często -1. Licz bajty samodzielnie i ustal limit.' },
    { naglowek: 'Rozpakowanie bez walidacji ścieżki docelowej', nowyNaglowek: 'Rozpakowanie bez sprawdzenia', tekst: 'Nazwę wpisu wymyślił autor archiwum:', kod: `Path target = targetDir.resolve(entry.getName()); // np. ../../app/config.yml
Files.copy(in, target);                           // zapis poza targetDir` },
    { naglowek: 'Naprawa: walidacja, że ścieżka pozostaje w katalogu docelowym', nowyNaglowek: 'Naprawa: sprawdź ścieżkę', tekst: 'Porównuj obiekty `Path`, a nie teksty. Dla tekstów `/dane/cel2` też „zaczyna się” od `/dane/cel`:', kod: `Path root = targetDir.toAbsolutePath().normalize();
Path target = root.resolve(entry.getName()).normalize();
if (!target.startsWith(root)) {
    throw new IOException("wpis poza katalogiem: " + entry.getName());
}
Files.createDirectories(target.getParent());
Files.copy(in, target);` },
    { naglowek: 'Kiedy java.util.zip', nowyNaglowek: 'Kiedy inna biblioteka?', tekst: '`java.util.zip` wystarczy do zwykłych archiwów. Po bibliotekę sięgnij, gdy potrzebujesz:\n- hasła i szyfrowania: zip4j,\n- formatów tar lub 7z: Apache Commons Compress.\n\nPojedynczy plik do wysłania przez sieć zwykle wystarczy skompresować GZIP-em.' },
    { naglowek: 'Katalog metod: ZipOutputStream, ZipInputStream, ZipEntry', nowyNaglowek: 'Ściąga', tekst: 'Zapis: `putNextEntry()`, `write()`, `closeEntry()`. Poziom kompresji od 0 do 9 ustawia `setLevel()`.\n\nOdczyt po kolei: `getNextEntry()`, `readAllBytes()`.\n\nOdczyt wybranego pliku: `ZipFile` i `getEntry("nazwa")`, które zwraca `null`, gdy wpisu nie ma.\n\nZmiana istniejącego archiwum: otwórz je jak dysk przez `FileSystems.newFileSystem(plik)` i używaj zwykłych metod `Files`.', kod: `try (ZipFile zip = new ZipFile("paczka.zip")) {
    ZipEntry entry = zip.getEntry("docs/notatka.txt");
    try (InputStream in = zip.getInputStream(entry)) {
        System.out.println(new String(in.readAllBytes(), StandardCharsets.UTF_8));
    }
}

try (FileSystem zip = FileSystems.newFileSystem(Path.of("paczka.zip"))) {
    Files.writeString(zip.getPath("nowy.txt"), "dopisany bez pakowania reszty ręcznie");
}` },
    { naglowek: 'Podsumowanie', tekst: 'Do archiwum piszesz po jednym wpisie: otwórz, zapisz, zamknij. Czytasz przez `getNextEntry()` albo wybierasz plik z `ZipFile`. W nazwach używaj `/`. Przy cudzych archiwach sprawdzaj ścieżkę po `normalize()` i licz rozpakowane bajty.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Utwórz archiwum z jednym wpisem notatka.txt. Sprawdź, że plik istnieje, i wypisz jego dwa pierwsze bajty jako litery.', hint: 'Każde niepuste archiwum ZIP zaczyna się od liter PK.', solution: imp(...B1) + main(`Path file = Files.createTempFile("zad", ".zip");
try (ZipOutputStream out = new ZipOutputStream(Files.newOutputStream(file))) {
    out.putNextEntry(new ZipEntry("notatka.txt"));
    out.write("Kup mleko".getBytes(StandardCharsets.UTF_8));
    out.closeEntry();
}
byte[] bytes = Files.readAllBytes(file);
System.out.println(bytes.length > 0);                   // true
System.out.println((char) bytes[0] + "" + (char) bytes[1]); // PK
Files.delete(file);`).replace(', java.util.Map', '') },
    2: { prompt: 'Napisz zip(plik, mapa nazwa → tekst) i utwórz archiwum z trzema plikami. Co się stanie, gdy dwa razy dodasz wpis o tej samej nazwie?', hint: 'putNextEntry() rzuci ZipException: duplicate entry.', solution: imp(...B1, ZX) + ZIP + main(`Path file = Files.createTempFile("zad", ".zip");
zip(file, Map.of("a.txt", "pierwszy", "b.txt", "drugi", "c.txt", "trzeci"));
System.out.println(Files.size(file) > 0); // true
try (ZipOutputStream out = new ZipOutputStream(Files.newOutputStream(file))) {
    out.putNextEntry(new ZipEntry("a.txt"));
    out.putNextEntry(new ZipEntry("a.txt"));
} catch (ZipException e) {
    System.out.println(e.getMessage()); // duplicate entry: a.txt
}
Files.delete(file);`) },
    3: { prompt: 'Wypisz nazwy wpisów z archiwum na dwa sposoby: przez ZipInputStream i przez ZipFile.', hint: 'getNextEntry() w pętli do null. ZipFile ma metodę stream().', solution: imp(...B1, ZI, ZF) + ZIP + main(`Path file = Files.createTempFile("zad", ".zip");
zip(file, Map.of("a.txt", "1", "docs/b.txt", "2"));
try (ZipInputStream in = new ZipInputStream(Files.newInputStream(file))) {
    ZipEntry entry;
    while ((entry = in.getNextEntry()) != null) System.out.println(entry.getName());
}
try (ZipFile zip = new ZipFile(file.toFile())) {
    System.out.println("wpisów: " + zip.size()); // 2
    zip.stream().map(ZipEntry::getName).sorted().forEach(System.out::println);
}
Files.delete(file);`) },
    4: { prompt: 'Odczytaj z archiwum teksty wszystkich wpisów, także z polskimi literami. Czemu nie wolno zamknąć czytnika po pierwszym wpisie?', hint: 'Zamknięcie BufferedReader zamknęłoby cały ZipInputStream. Czytaj przez in.readAllBytes().', solution: imp(...B2) + ZIP + `static void print(Path file) throws IOException {
    try (ZipInputStream in = new ZipInputStream(Files.newInputStream(file))) {
        ZipEntry entry;
        while ((entry = in.getNextEntry()) != null) {
            String text = new String(in.readAllBytes(), StandardCharsets.UTF_8); // tylko ten wpis
            System.out.println(entry.getName() + ": " + text);
        }
    }
}

` + main(`Map<String, String> entries = new LinkedHashMap<>();
entries.put("a.txt", "zażółć gęślą jaźń");
entries.put("b.txt", "drugi");
Path file = Files.createTempFile("zad", ".zip");
zip(file, entries);
print(file);
Files.delete(file);`) },
    5: { prompt: 'Dodaj wpis docs/readme.txt i pusty katalog logs/. Sprawdź isDirectory() dla obu.', hint: 'Katalog to wpis, którego nazwa kończy się znakiem /. Nie ma zawartości.', solution: imp(...B1, ZF) + main(`Path file = Files.createTempFile("zad", ".zip");
try (ZipOutputStream out = new ZipOutputStream(Files.newOutputStream(file))) {
    out.putNextEntry(new ZipEntry("docs/readme.txt"));
    out.write("opis".getBytes(StandardCharsets.UTF_8));
    out.closeEntry();
    out.putNextEntry(new ZipEntry("logs/"));
    out.closeEntry();
}
try (ZipFile zip = new ZipFile(file.toFile())) {
    zip.stream().forEach(e -> System.out.println(e.getName() + " katalog: " + e.isDirectory()));
}
Files.delete(file);`) },
    6: { prompt: 'Policz w archiwum pliki i katalogi osobno oraz sumę rozmiarów przed kompresją i po niej.', hint: 'ZipFile zna rozmiary od razu: getSize() i getCompressedSize().', solution: imp(...B1, ZF, LI) + ZIP + main(`Path file = Files.createTempFile("zad", ".zip");
zip(file, Map.of("a.txt", "Ala ma kota. ".repeat(1000), "docs/", "", "docs/b.txt", "krótki"));
int files = 0, dirs = 0;
long before = 0, after = 0;
try (ZipFile zip = new ZipFile(file.toFile())) {
    for (ZipEntry entry : zip.stream().toList()) {
        if (entry.isDirectory()) dirs++;
        else files++;
        before += entry.getSize();
        after += entry.getCompressedSize();
    }
}
System.out.println("pliki: " + files + ", katalogi: " + dirs); // 2 i 1
System.out.println(before + " B, po kompresji " + after + " B");
Files.delete(file);`) },
    7: { prompt: 'Napisz readEntry(plik, nazwa), która zwraca tekst jednego wpisu jako Optional. Nie czytaj pozostałych wpisów.', hint: 'ZipFile.getEntry() zwraca null, gdy wpisu nie ma.', solution: imp(...B1, ZF, 'java.io.InputStream', 'java.util.Optional') + ZIP + `static Optional<String> readEntry(Path file, String name) throws IOException {
    try (ZipFile zip = new ZipFile(file.toFile())) {
        ZipEntry entry = zip.getEntry(name);
        if (entry == null) return Optional.empty();
        try (InputStream in = zip.getInputStream(entry)) {
            return Optional.of(new String(in.readAllBytes(), StandardCharsets.UTF_8));
        }
    }
}

` + main(`Path file = Files.createTempFile("zad", ".zip");
zip(file, Map.of("a.txt", "pierwszy", "b.txt", "drugi"));
System.out.println(readEntry(file, "b.txt")); // Optional[drugi]
System.out.println(readEntry(file, "x.txt")); // Optional.empty
Files.delete(file);`) },
    8: { prompt: 'Spakuj mapę nazwa → tekst, odczytaj archiwum do drugiej mapy i porównaj je przez equals().', hint: 'Użyj UTF-8 w obie strony. Sprawdź też pusty tekst i polskie znaki w nazwie.', solution: imp(...B2) + ZIP + READ + main(`Map<String, String> entries = Map.of("łąka.txt", "zażółć", "pusty.txt", "", "docs/b.txt", "drugi");
Path file = Files.createTempFile("zad", ".zip");
zip(file, entries);
System.out.println(read(file).equals(entries)); // true
Files.delete(file);`) },
    9: { prompt: 'Spakuj 100 000 bajtów trzech rodzajów: same zera, powtarzany tekst i losowe. Porównaj rozmiary archiwów.', hint: 'Losowych danych nie da się skompresować. Archiwum będzie nawet trochę większe.', solution: imp(ZO, ZE, BO, IOE, 'java.util.Arrays', 'java.util.Random', CS) + `static int zipSize(byte[] data) throws IOException {
    ByteArrayOutputStream bytes = new ByteArrayOutputStream();
    try (ZipOutputStream out = new ZipOutputStream(bytes)) {
        out.putNextEntry(new ZipEntry("dane"));
        out.write(data);
        out.closeEntry();
    }
    return bytes.size();
}

` + main(`byte[] random = new byte[100_000];
new Random(1).nextBytes(random);
byte[] text = Arrays.copyOf("Ala ma kota. ".repeat(10_000).getBytes(StandardCharsets.UTF_8), 100_000);
System.out.println("zera:    " + zipSize(new byte[100_000]));
System.out.println("tekst:   " + zipSize(text));
System.out.println("losowe:  " + zipSize(random)); // ponad 100 000`) },
    10: { prompt: 'Utwórz katalog tymczasowy z archiwum w środku, a potem usuń wszystko, także gdy po drodze wystąpi wyjątek.', hint: 'Sprzątanie w finally. Katalog da się usunąć dopiero, gdy jest pusty.', solution: imp(...B1) + ZIP + main(`Path dir = Files.createTempDirectory("zad");
Path file = dir.resolve("paczka.zip");
try {
    zip(file, Map.of("a.txt", "tekst"));
    System.out.println("istnieje: " + Files.exists(file)); // true
} finally {
    Files.deleteIfExists(file); // najpierw plik
    Files.delete(dir);          // potem pusty katalog
}
System.out.println("istnieje: " + Files.exists(dir)); // false`) },
    11: { prompt: 'Rozpakuj archiwum z wpisem sub/deep/plik.txt do katalogu tymczasowego. Utwórz brakujące katalogi.', hint: 'Files.createDirectories(target.getParent()) przed Files.copy(in, target).', solution: imp(...B1, ZI, STR, CMP) + ZIP + UNZIP + DEL + main(`Path dir = Files.createTempDirectory("zad");
Path file = dir.resolve("paczka.zip"), target = dir.resolve("cel");
zip(file, Map.of("a.txt", "góra", "sub/deep/plik.txt", "głęboko"));
unzip(file, target);
System.out.println(Files.readString(target.resolve("sub/deep/plik.txt"))); // głęboko
deleteTree(dir);`) },
    12: { prompt: 'Spakuj katalog z podkatalogami. Nazwy wpisów mają być względne i z ukośnikiem / także na Windowsie.', hint: 'dir.relativize(path).toString().replace(\'\\\\\', \'/\'). Archiwum zapisz poza pakowanym katalogiem.', solution: imp(ZO, ZE, ZF, FI, PA, IOE, STR, CMP) + ZIPDIR + DEL + main(`Path dir = Files.createTempDirectory("zad");
Path source = dir.resolve("projekt"), file = dir.resolve("projekt.zip"); // zip obok, nie w środku
Files.createDirectories(source.resolve("src/main"));
Files.writeString(source.resolve("README.md"), "opis");
Files.writeString(source.resolve("src/main/App.java"), "class App {}");
zipDir(source, file);
try (ZipFile zip = new ZipFile(file.toFile())) {
    zip.stream().map(ZipEntry::getName).forEach(System.out::println); // README.md, src/main/App.java
}
deleteTree(dir);`) },
    13: { prompt: 'Spakuj katalog, rozpakuj go w innym miejscu i porównaj oba: te same nazwy plików i ta sama zawartość.', hint: 'Zrób mapę ścieżka względna → tekst dla każdego katalogu i porównaj mapy.', solution: imp(ZO, ZE, ZI, FI, PA, IOE, STR, CMP, MA, 'java.util.TreeMap') + ZIPDIR + UNZIP + DEL + `static Map<String, String> snapshot(Path dir) throws IOException {
    Map<String, String> files = new TreeMap<>();
    try (Stream<Path> paths = Files.walk(dir)) {
        for (Path path : paths.filter(Files::isRegularFile).toList()) {
            files.put(dir.relativize(path).toString(), Files.readString(path));
        }
    }
    return files;
}

` + main(`Path dir = Files.createTempDirectory("zad");
Path source = dir.resolve("a"), target = dir.resolve("b"), file = dir.resolve("a.zip");
Files.createDirectories(source.resolve("docs"));
Files.writeString(source.resolve("x.txt"), "zażółć");
Files.writeString(source.resolve("docs/y.txt"), "drugi");
zipDir(source, file);
unzip(file, target);
System.out.println(snapshot(source).equals(snapshot(target))); // true
deleteTree(dir);`) },
    14: { prompt: 'Napisz isSafe(katalog, nazwa wpisu). Sprawdź: a.txt, docs/../a.txt, ../zly.txt oraz ../cel2/x.txt dla katalogu o nazwie cel.', hint: 'normalize(), potem Path.startsWith(). Ostatni przypadek oszuka porównanie samych tekstów.', solution: imp(PA, LI) + `static boolean isSafe(Path targetDir, String entryName) {
    Path root = targetDir.toAbsolutePath().normalize();
    return root.resolve(entryName).normalize().startsWith(root);
}

` + main(`Path dir = Path.of("cel");
for (String name : List.of("a.txt", "docs/../a.txt", "../zly.txt", "../cel2/x.txt")) {
    System.out.println(name + " " + isSafe(dir, name));
}
// true, true, false, false
Path root = dir.toAbsolutePath().normalize();
Path tricky = root.resolve("../cel2/x.txt").normalize();
System.out.println(tricky.toString().startsWith(root.toString())); // true - tekst dał się oszukać`, '') },
    15: { prompt: 'Z archiwum z plikami .txt, .log i .TXT odczytaj tylko pliki tekstowe, bez względu na wielkość liter końcówki. Pomiń też katalogi.', hint: 'entry.getName().toLowerCase(Locale.ROOT).endsWith(".txt"). Pominięty wpis nie wymaga niczego, wystarczy getNextEntry().', solution: imp(...B2, 'java.util.Locale') + ZIP + main(`Map<String, String> entries = new LinkedHashMap<>();
entries.put("a.txt", "pierwszy");
entries.put("b.log", "dziennik");
entries.put("C.TXT", "trzeci");
Path file = Files.createTempFile("zad", ".zip");
zip(file, entries);
try (ZipInputStream in = new ZipInputStream(Files.newInputStream(file))) {
    ZipEntry entry;
    while ((entry = in.getNextEntry()) != null) {
        if (entry.isDirectory() || !entry.getName().toLowerCase(Locale.ROOT).endsWith(".txt")) continue;
        System.out.println(entry.getName() + ": " + new String(in.readAllBytes(), StandardCharsets.UTF_8));
    }
}
Files.delete(file);`) },
    16: { prompt: 'Dopisz plik do istniejącego archiwum na dwa sposoby: przepisując wszystkie wpisy i otwierając archiwum jako system plików.', hint: 'FileSystems.newFileSystem(plik), a potem Files.writeString(zip.getPath("nowy.txt"), ...).', solution: imp(...B2, 'java.nio.file.FileSystem', 'java.nio.file.FileSystems', 'java.nio.file.StandardCopyOption') + ZIP + READ + `static void append(Path file, String name, String content) throws IOException {
    Map<String, String> entries = read(file); // dobre tylko dla małych archiwów z tekstem
    entries.put(name, content);
    Path temp = file.resolveSibling(file.getFileName() + ".tmp");
    zip(temp, entries);
    Files.move(temp, file, StandardCopyOption.REPLACE_EXISTING);
}

` + main(`Path file = Files.createTempFile("zad", ".zip");
zip(file, Map.of("a.txt", "pierwszy"));
append(file, "b.txt", "drugi");
try (FileSystem zip = FileSystems.newFileSystem(file)) {
    Files.writeString(zip.getPath("c.txt"), "trzeci");
}
System.out.println(new java.util.TreeMap<>(read(file))); // {a.txt=pierwszy, b.txt=drugi, c.txt=trzeci}
Files.delete(file);`) },
    17: { prompt: 'Spakuj długi powtarzalny tekst z poziomem kompresji 0, 1, 6 i 9. Wypisz rozmiary i procent oszczędności.', hint: 'out.setLevel(poziom) przed putNextEntry(). Poziom 0 nie kompresuje wcale.', solution: imp(ZO, ZE, BO, IOE, CS, LI) + `static int zipSize(byte[] data, int level) throws IOException {
    ByteArrayOutputStream bytes = new ByteArrayOutputStream();
    try (ZipOutputStream out = new ZipOutputStream(bytes)) {
        out.setLevel(level);
        out.putNextEntry(new ZipEntry("tekst.txt"));
        out.write(data);
        out.closeEntry();
    }
    return bytes.size();
}

` + main(`StringBuilder text = new StringBuilder();
for (int i = 0; i < 20_000; i++) text.append("Wpis numer ").append(i * 7919L % 10_007).append(" w dzienniku.\\n");
byte[] data = text.toString().getBytes(StandardCharsets.UTF_8);
for (int level : List.of(0, 1, 6, 9)) {
    int size = zipSize(data, level);
    System.out.printf("poziom %d: %d B, oszczędność %d%%%n", level, size, Math.round(100 - 100.0 * size / data.length));
}`) },
    18: { prompt: 'Przepisz archiwum, dodając do nazw przedrostek backup/. Nie wczytuj całych plików do pamięci.', hint: 'in.transferTo(out) kopiuje bieżący wpis małymi porcjami.', solution: imp(...B2) + ZIP + READ + main(`Path source = Files.createTempFile("zad", ".zip"), target = Files.createTempFile("zad", ".zip");
zip(source, Map.of("a.txt", "pierwszy", "docs/b.txt", "drugi"));
try (ZipInputStream in = new ZipInputStream(Files.newInputStream(source));
     ZipOutputStream out = new ZipOutputStream(Files.newOutputStream(target))) {
    ZipEntry entry;
    while ((entry = in.getNextEntry()) != null) {
        out.putNextEntry(new ZipEntry("backup/" + entry.getName())); // nowy wpis, nie stary obiekt
        in.transferTo(out);
        out.closeEntry();
    }
}
System.out.println(new java.util.TreeMap<>(read(target)));
Files.delete(source);
Files.delete(target);`) },
    19: { prompt: 'Utwórz puste archiwum i odczytaj je. Potem podaj ZipInputStream zwykły tekst zamiast archiwum. Jak odróżnić te przypadki?', hint: 'W obu getNextEntry() zwraca null. ZipFile dla złego pliku rzuci ZipException.', solution: imp(...B1, ZI, ZF, ZX, LI) + ZIP + main(`Path empty = Files.createTempFile("zad", ".zip"), text = Files.createTempFile("zad", ".zip");
zip(empty, Map.of());
Files.writeString(text, "to nie jest archiwum");
for (Path file : List.of(empty, text)) {
    try (ZipInputStream in = new ZipInputStream(Files.newInputStream(file))) {
        System.out.println("strumień: " + in.getNextEntry()); // null w obu
    }
    try (ZipFile zip = new ZipFile(file.toFile())) {
        System.out.println("ZipFile: wpisów " + zip.size()); // 0
    } catch (ZipException e) {
        System.out.println("ZipFile: to nie jest ZIP");
    }
    Files.delete(file);
}`) },
    20: { prompt: 'Na końcu archiwum dodaj wpis manifest.txt: dla każdego pliku nazwa, rozmiar i suma SHA-256. Po odczycie sprawdź zgodność.', hint: 'MessageDigest.getInstance("SHA-256").digest(bajty) i HexFormat.of().formatHex().', solution: imp(...B2, 'java.security.MessageDigest', 'java.security.NoSuchAlgorithmException', 'java.util.HexFormat') + ZIP + READ + `static String line(String name, String content) throws NoSuchAlgorithmException {
    byte[] bytes = content.getBytes(StandardCharsets.UTF_8);
    String hash = HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
    return name + ";" + bytes.length + ";" + hash + "\\n";
}

static String manifest(Map<String, String> entries) throws NoSuchAlgorithmException {
    StringBuilder text = new StringBuilder();
    for (Map.Entry<String, String> entry : entries.entrySet()) text.append(line(entry.getKey(), entry.getValue()));
    return text.toString();
}

` + main(`Map<String, String> entries = new LinkedHashMap<>();
entries.put("a.txt", "pierwszy");
entries.put("b.txt", "drugi");
entries.put("manifest.txt", manifest(entries));
Path file = Files.createTempFile("zad", ".zip");
zip(file, entries);

Map<String, String> loaded = read(file);
String expected = loaded.remove("manifest.txt");
System.out.print(expected);
System.out.println(manifest(loaded).equals(expected)); // true
loaded.put("a.txt", "podmieniony");
System.out.println(manifest(loaded).equals(expected)); // false
Files.delete(file);`, 'IOException, NoSuchAlgorithmException') },
    21: { prompt: 'Napisz bezpieczne unzip(). Przygotuj archiwum z wpisem ../zly.txt i pokaż, że nic nie powstało poza katalogiem.', hint: 'Sprawdź ścieżkę przed utworzeniem pliku. Złe archiwum odrzuć w całości.', solution: imp(...B2, STR, CMP) + ZIP + UNZIP + DEL + main(`Path dir = Files.createTempDirectory("zad");
Path file = dir.resolve("paczka.zip"), target = dir.resolve("cel");
Map<String, String> entries = new LinkedHashMap<>();
entries.put("ok.txt", "dobry");
entries.put("../zly.txt", "uciekam");
zip(file, entries); // ZipEntry nie sprawdza nazw
try {
    unzip(file, target);
} catch (IOException e) {
    System.out.println(e.getMessage()); // wpis poza katalogiem: ../zly.txt
}
System.out.println(Files.exists(dir.resolve("zly.txt")));   // false
System.out.println(Files.exists(target.resolve("ok.txt"))); // true - to, co było wcześniej, trzeba posprzątać
deleteTree(dir);`) },
    22: { prompt: 'Zrób kopię zapasową katalogu do pliku backup_DATA.zip z datą i godziną w nazwie. Przywróć ją i porównaj bajty plików.', hint: 'DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss"). Do porównania plików służy Files.mismatch(), które daje -1 dla równych.', solution: imp(ZO, ZE, ZI, FI, PA, IOE, STR, CMP, 'java.time.LocalDateTime', 'java.time.format.DateTimeFormatter') + ZIPDIR + UNZIP + DEL + main(`Path dir = Files.createTempDirectory("zad");
Path source = Files.createDirectories(dir.resolve("dane"));
Files.write(source.resolve("obraz.bin"), new byte[]{1, 2, 3, -4});
Files.writeString(source.resolve("a.txt"), "tekst");

String time = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss"));
Path backup = dir.resolve("backup_" + time + ".zip"); // nazwa bez dwukropków, bo Windows ich nie przyjmie
zipDir(source, backup);
Path restored = dir.resolve("przywrocone");
unzip(backup, restored);
for (String name : new String[]{"obraz.bin", "a.txt"}) {
    System.out.println(name + " " + (Files.mismatch(source.resolve(name), restored.resolve(name)) == -1)); // true
}
deleteTree(dir);`) },
    23: { prompt: 'Zbuduj archiwum w pamięci i włóż je jako jeden wpis do drugiego. Odczytaj plik z wewnętrznego archiwum bez zapisu na dysk.', hint: 'Bieżący wpis ZipInputStream to zwykły strumień, więc możesz owinąć go drugim ZipInputStream. Nie zamykaj wewnętrznego.', solution: imp(ZO, ZI, ZE, BI, BO, IOE, CS) + `static byte[] zip(String name, byte[] content) throws IOException {
    ByteArrayOutputStream bytes = new ByteArrayOutputStream();
    try (ZipOutputStream out = new ZipOutputStream(bytes)) {
        out.putNextEntry(new ZipEntry(name));
        out.write(content);
        out.closeEntry();
    }
    return bytes.toByteArray();
}

` + main(`byte[] inner = zip("sekret.txt", "jestem w środku".getBytes(StandardCharsets.UTF_8));
byte[] outer = zip("inner.zip", inner);
try (ZipInputStream in = new ZipInputStream(new ByteArrayInputStream(outer))) {
    System.out.println(in.getNextEntry().getName()); // inner.zip
    ZipInputStream nested = new ZipInputStream(in);
    System.out.println(nested.getNextEntry().getName()); // sekret.txt
    System.out.println(new String(nested.readAllBytes(), StandardCharsets.UTF_8));
}`) },
    24: { prompt: 'java.util.zip nie obsługuje haseł. Zaszyfruj całe archiwum AES-GCM kluczem z hasła i odszyfruj. Pokaż, co da złe hasło.', hint: 'Klucz z hasła robi PBKDF2WithHmacSHA256 z losową solą. Złe hasło daje AEADBadTagException.', solution: imp(ZO, ZI, ZE, BI, BO, IOE, CS, 'java.nio.ByteBuffer', 'java.security.GeneralSecurityException', 'java.security.SecureRandom', 'javax.crypto.AEADBadTagException', 'javax.crypto.Cipher', 'javax.crypto.SecretKey', 'javax.crypto.SecretKeyFactory', 'javax.crypto.spec.GCMParameterSpec', 'javax.crypto.spec.PBEKeySpec', 'javax.crypto.spec.SecretKeySpec') + `static SecretKey key(char[] password, byte[] salt) throws GeneralSecurityException {
    SecretKeyFactory factory = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256");
    return new SecretKeySpec(factory.generateSecret(new PBEKeySpec(password, salt, 600_000, 256)).getEncoded(), "AES");
}

static byte[] encrypt(byte[] data, char[] password) throws GeneralSecurityException {
    byte[] salt = new byte[16], iv = new byte[12];
    new SecureRandom().nextBytes(salt);
    new SecureRandom().nextBytes(iv);
    Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
    cipher.init(Cipher.ENCRYPT_MODE, key(password, salt), new GCMParameterSpec(128, iv));
    byte[] encrypted = cipher.doFinal(data);
    return ByteBuffer.allocate(28 + encrypted.length).put(salt).put(iv).put(encrypted).array();
}

static byte[] decrypt(byte[] data, char[] password) throws GeneralSecurityException {
    ByteBuffer buffer = ByteBuffer.wrap(data);
    byte[] salt = new byte[16], iv = new byte[12];
    buffer.get(salt).get(iv);
    byte[] encrypted = new byte[buffer.remaining()];
    buffer.get(encrypted);
    Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
    cipher.init(Cipher.DECRYPT_MODE, key(password, salt), new GCMParameterSpec(128, iv));
    return cipher.doFinal(encrypted);
}

` + main(`ByteArrayOutputStream bytes = new ByteArrayOutputStream();
try (ZipOutputStream out = new ZipOutputStream(bytes)) {
    out.putNextEntry(new ZipEntry("umowa.txt"));
    out.write("poufne".getBytes(StandardCharsets.UTF_8));
    out.closeEntry();
}
byte[] secret = encrypt(bytes.toByteArray(), "długie hasło".toCharArray());
try (ZipInputStream in = new ZipInputStream(new ByteArrayInputStream(decrypt(secret, "długie hasło".toCharArray())))) {
    System.out.println(in.getNextEntry().getName() + ": " + new String(in.readAllBytes(), StandardCharsets.UTF_8));
}
try {
    decrypt(secret, "inne".toCharArray());
} catch (AEADBadTagException e) {
    System.out.println("złe hasło albo zmieniony plik");
}`, 'IOException, GeneralSecurityException') },
    25: { prompt: 'Zrób archiwum tylko z plikami nowymi lub zmienionymi od poprzedniej kopii. Rozmiar nie wystarczy: „kot” i „pies” się różnią, ale „kot” i „pot” mają tyle samo znaków.', hint: 'ZipEntry pamięta sumę kontrolną: getCrc(). Dla pliku z dysku policz ją klasą CRC32.', solution: imp(ZO, ZE, ZF, FI, PA, IOE, STR, CMP, LI, 'java.util.ArrayList', 'java.util.zip.CRC32') + ZIPDIR + DEL + `static long crc(Path path) throws IOException {
    CRC32 crc = new CRC32();
    crc.update(Files.readAllBytes(path));
    return crc.getValue();
}

static List<Path> changed(Path dir, Path previous) throws IOException {
    List<Path> result = new ArrayList<>();
    try (ZipFile zip = new ZipFile(previous.toFile()); Stream<Path> paths = Files.walk(dir)) {
        for (Path path : paths.filter(Files::isRegularFile).sorted().toList()) {
            ZipEntry old = zip.getEntry(dir.relativize(path).toString().replace('\\\\', '/'));
            if (old == null || old.getSize() != Files.size(path) || old.getCrc() != crc(path)) result.add(path);
        }
    }
    return result;
}

` + main(`Path root = Files.createTempDirectory("zad");
Path dir = Files.createDirectories(root.resolve("dane")), full = root.resolve("pelna.zip"), extra = root.resolve("zmiany.zip");
Files.writeString(dir.resolve("a.txt"), "kot");
Files.writeString(dir.resolve("b.txt"), "bez zmian");
zipDir(dir, full);
Files.writeString(dir.resolve("a.txt"), "pot"); // ten sam rozmiar
Files.writeString(dir.resolve("c.txt"), "nowy");

try (ZipOutputStream out = new ZipOutputStream(Files.newOutputStream(extra))) {
    for (Path path : changed(dir, full)) {
        String name = dir.relativize(path).toString().replace('\\\\', '/');
        System.out.println("pakuję " + name); // a.txt i c.txt
        out.putNextEntry(new ZipEntry(name));
        Files.copy(path, out);
        out.closeEntry();
    }
}
deleteTree(root);`) },
    26: { prompt: 'Trzy wątki przygotowują raporty równolegle, a do archiwum trafiają one po kolei. Czemu wątki nie mogą pisać do ZipOutputStream naraz?', hint: 'Zbierz wyniki przez Future.get() i pisz w jednym wątku. W archiwum otwarty może być tylko jeden wpis.', solution: imp(ZO, ZI, ZE, BI, BO, IOE, CS, LI, 'java.util.ArrayList', 'java.util.concurrent.ExecutionException', 'java.util.concurrent.ExecutorService', 'java.util.concurrent.Executors', 'java.util.concurrent.Future') + `static String report(String name) {
    return "Raport: " + name; // tu byłaby długa praca
}

` + main(`List<String> names = List.of("sprzedaz", "magazyn", "zwroty");
ByteArrayOutputStream bytes = new ByteArrayOutputStream();
try (ExecutorService pool = Executors.newFixedThreadPool(3); ZipOutputStream out = new ZipOutputStream(bytes)) {
    List<Future<String>> results = new ArrayList<>();
    for (String name : names) results.add(pool.submit(() -> report(name)));
    for (int i = 0; i < names.size(); i++) { // zapis tylko w tym wątku
        out.putNextEntry(new ZipEntry(names.get(i) + ".txt"));
        out.write(results.get(i).get().getBytes(StandardCharsets.UTF_8));
        out.closeEntry();
    }
}
try (ZipInputStream in = new ZipInputStream(new ByteArrayInputStream(bytes.toByteArray()))) {
    ZipEntry entry;
    while ((entry = in.getNextEntry()) != null) {
        System.out.println(entry.getName() + " -> " + new String(in.readAllBytes(), StandardCharsets.UTF_8));
    }
}`, 'IOException, InterruptedException, ExecutionException') },
    27: { prompt: 'Napisz isValid(plik), która czyta każdy wpis do końca. Sprawdź dobre archiwum, zmieniony bajt w środku, uciętą końcówkę i zwykły tekst.', hint: 'ZipFile wykryje brak spisu plików, a odczyt każdego wpisu wykryje złą sumę kontrolną.', solution: imp(...B1, ZF, 'java.io.InputStream', 'java.io.OutputStream', 'java.util.Arrays') + ZIP + `static boolean isValid(Path file) {
    try (ZipFile zip = new ZipFile(file.toFile())) {
        for (ZipEntry entry : zip.stream().toList()) {
            try (InputStream in = zip.getInputStream(entry); InputStream checked = new java.util.zip.CheckedInputStream(in, new java.util.zip.CRC32())) {
                checked.transferTo(OutputStream.nullOutputStream());
                long crc = ((java.util.zip.CheckedInputStream) checked).getChecksum().getValue();
                if (crc != entry.getCrc()) return false;
            }
        }
        return true;
    } catch (IOException e) {
        return false;
    }
}

` + main(`Path file = Files.createTempFile("zad", ".zip");
zip(file, Map.of("a.txt", "Ala ma kota, a kot ma Alę."));
byte[] good = Files.readAllBytes(file);
System.out.println(isValid(file)); // true

byte[] damaged = good.clone();
damaged[45] ^= 1;
Files.write(file, damaged);
System.out.println(isValid(file)); // false

Files.write(file, Arrays.copyOf(good, good.length - 10));
System.out.println(isValid(file)); // false
Files.writeString(file, "zwykły tekst");
System.out.println(isValid(file)); // false
Files.delete(file);`) },
    28: { prompt: 'Broń się przed bombą ZIP: ustal limit bajtów na wpis, na całe archiwum i limit liczby wpisów. Licz bajty podczas czytania.', hint: 'Nie ufaj getSize(). Czytaj porcjami do bufora i przerwij po przekroczeniu limitu.', solution: imp(ZO, ZI, ZE, BI, BO, IOE, 'java.io.InputStream') + `static final int MAX_ENTRIES = 100;
static final long MAX_ENTRY = 1_000_000, MAX_TOTAL = 5_000_000;

static long check(InputStream source) throws IOException {
    long total = 0;
    int entries = 0;
    byte[] buffer = new byte[8192];
    try (ZipInputStream in = new ZipInputStream(source)) {
        ZipEntry entry;
        while ((entry = in.getNextEntry()) != null) {
            if (++entries > MAX_ENTRIES) throw new IOException("za dużo plików");
            long size = 0;
            int count;
            while ((count = in.read(buffer)) != -1) {
                size += count;
                total += count;
                if (size > MAX_ENTRY || total > MAX_TOTAL) throw new IOException("za duży po rozpakowaniu: " + entry.getName());
            }
        }
    }
    return total;
}

static byte[] zeros(int size) throws IOException {
    ByteArrayOutputStream bytes = new ByteArrayOutputStream();
    try (ZipOutputStream out = new ZipOutputStream(bytes)) {
        out.putNextEntry(new ZipEntry("zera.bin"));
        out.write(new byte[size]);
        out.closeEntry();
    }
    return bytes.toByteArray();
}

` + main(`System.out.println(check(new ByteArrayInputStream(zeros(500_000)))); // 500000
byte[] bomb = zeros(10_000_000);
System.out.println("archiwum ma tylko " + bomb.length + " B");
try {
    check(new ByteArrayInputStream(bomb));
} catch (IOException e) {
    System.out.println(e.getMessage()); // przerwane po około 1 MB
}`) },
    29: { prompt: 'Napisz zip(mapa) → byte[] i unzip(byte[]) → mapa, bez plików na dysku. Wartości to bajty. Porównaj wynik z oryginałem.', hint: 'Tablice porównuje się przez Arrays.equals(), więc equals() na mapach z byte[] da false. toByteArray() wywołaj po zamknięciu ZipOutputStream.', solution: imp(ZO, ZI, ZE, BI, BO, IOE, MA, LHM, 'java.util.Arrays') + `static byte[] zip(Map<String, byte[]> entries) throws IOException {
    ByteArrayOutputStream bytes = new ByteArrayOutputStream();
    try (ZipOutputStream out = new ZipOutputStream(bytes)) {
        for (Map.Entry<String, byte[]> entry : entries.entrySet()) {
            out.putNextEntry(new ZipEntry(entry.getKey()));
            out.write(entry.getValue());
            out.closeEntry();
        }
    }
    return bytes.toByteArray(); // dopiero po zamknięciu
}

static Map<String, byte[]> unzip(byte[] data) throws IOException {
    Map<String, byte[]> entries = new LinkedHashMap<>();
    try (ZipInputStream in = new ZipInputStream(new ByteArrayInputStream(data))) {
        ZipEntry entry;
        while ((entry = in.getNextEntry()) != null) entries.put(entry.getName(), in.readAllBytes());
    }
    return entries;
}

` + main(`Map<String, byte[]> source = Map.of("a.bin", new byte[]{1, 2, 3}, "b.bin", new byte[0]);
Map<String, byte[]> copy = unzip(zip(source));
System.out.println(source.equals(copy)); // false - porównuje tablice przez ==
boolean same = source.keySet().equals(copy.keySet())
        && source.keySet().stream().allMatch(name -> Arrays.equals(source.get(name), copy.get(name)));
System.out.println(same); // true`) },
    30: { prompt: 'Zbierz całość: spakuj projekt z podkatalogami, pomiń katalog target i pliki .tmp, rozpakuj bezpiecznie w innym miejscu i wypisz, co się przeniosło.', hint: 'Filtruj ścieżki względne. Rozpakuj do nowego katalogu metodą, która sprawdza każdą ścieżkę.', solution: imp(ZO, ZE, ZI, FI, PA, IOE, STR, CMP, LI) + `static boolean include(Path relative) {
    return !relative.startsWith("target") && !relative.toString().endsWith(".tmp");
}

static void zipProject(Path dir, Path file) throws IOException {
    try (Stream<Path> paths = Files.walk(dir); ZipOutputStream out = new ZipOutputStream(Files.newOutputStream(file))) {
        for (Path path : paths.filter(Files::isRegularFile).sorted().toList()) {
            Path relative = dir.relativize(path);
            if (!include(relative)) continue;
            out.putNextEntry(new ZipEntry(relative.toString().replace('\\\\', '/')));
            Files.copy(path, out);
            out.closeEntry();
        }
    }
}

` + UNZIP + DEL + main(`Path root = Files.createTempDirectory("zad");
Path project = root.resolve("projekt"), file = root.resolve("projekt.zip"), target = root.resolve("cel");
for (String name : List.of("pom.xml", "src/App.java", "target/App.class", "notatki.tmp")) {
    Path path = project.resolve(name);
    Files.createDirectories(path.getParent());
    Files.writeString(path, "zawartość " + name);
}
zipProject(project, file);
unzip(file, target);
try (Stream<Path> paths = Files.walk(target)) {
    for (Path path : paths.filter(Files::isRegularFile).sorted().toList()) {
        Path relative = target.relativize(path);
        boolean same = Files.mismatch(path, project.resolve(relative)) == -1;
        System.out.println(relative.toString().replace('\\\\', '/') + " zgodny: " + same); // pom.xml i src/App.java
    }
}
deleteTree(root);`) },
  },
  quiz: {
    1: Q('A', 'Gdzie w Javie są klasy do archiwów ZIP?', ['java.util.zip', 'java.io.archive', 'java.nio.zip.files', 'W osobnej bibliotece'], 'Nic nie trzeba dodawać do projektu. Osobna biblioteka przydaje się do haseł lub innych formatów.'),
    2: Q('D', 'Która klasa tworzy archiwum ZIP?', ['ZipInputStream', 'ZipFile', 'GZIPOutputStream', 'ZipOutputStream'], 'ZipFile i ZipInputStream czytają. GZIPOutputStream tworzy inny format, bez listy plików.'),
    3: Q('D', 'Czym jest ZipEntry?', ['Całym archiwum', 'Hasłem do archiwum', 'Poziomem kompresji', 'Jednym plikiem lub katalogiem w archiwum'], 'Ma nazwę, rozmiar, datę i sumę kontrolną. Sama zawartość idzie przez strumień.'),
    4: Q('B', 'Jaka jest kolejność przy zapisie jednego pliku?', ['write(), putNextEntry(), closeEntry()', 'putNextEntry(), write(), closeEntry()', 'closeEntry(), write(), putNextEntry()', 'putNextEntry(), closeEntry(), write()'], 'Najpierw trzeba otworzyć wpis, bo inaczej nie wiadomo, do którego pliku trafiają bajty.'),
    5: Q('D', 'Co zwraca getNextEntry() po ostatnim pliku?', ['Pusty wpis', 'Pierwszy wpis', 'Wyjątek', 'null'], 'Dlatego pętla odczytu ma warunek != null i sama się kończy.'),
    6: Q('C', 'Co daje nazwa wpisu docs/a.txt?', ['Błąd, bo / jest zabroniony', 'Plik o nazwie „docs”', 'Plik a.txt w katalogu docs', 'Dwa osobne pliki'], 'Katalog wynika z samej nazwy. Osobny wpis docs/ jest potrzebny tylko dla pustego katalogu.'),
    7: Q('B', 'Rozpakowujesz docs/a.txt, a katalogu docs nie ma. Co zrobić?', ['Nic, Files.copy() go utworzy', 'Wywołać Files.createDirectories() dla katalogu pliku', 'Zmienić nazwę wpisu', 'Zapisać plik dwa razy'], 'Bez tego dostaniesz NoSuchFileException. createDirectories() nie zgłasza błędu, gdy katalog już jest.'),
    8: Q('D', 'Na czym polega atak Zip Slip?', ['Archiwum ma hasło', 'Archiwum jest puste', 'Plik ma złą końcówkę', 'Nazwa wpisu z ../ zapisuje plik poza katalogiem'], 'Atakujący może tak nadpisać np. konfigurację albo podłożyć skrypt.'),
    9: Q('D', 'Jak ochronić się przed Zip Slip?', ['Sprawdzić rozmiar archiwum', 'Usunąć kropki z nazw', 'Włączyć kompresję', 'Uprościć ścieżkę i sprawdzić, czy jest w katalogu docelowym'], 'normalize(), a potem startsWith(root). Usuwanie kropek psuje dobre nazwy, np. a.txt.'),
    10: Q('D', 'Czy java.util.zip otworzy archiwum z hasłem?', ['Tak, przez setPassword()', 'Tak, hasło podaje się w ZipEntry', 'Tak, ale tylko do odczytu', 'Nie, trzeba innej biblioteki'], 'Potrafi to np. zip4j. Wybierz szyfrowanie AES, bo stary sposób z ZIP-a jest słaby.'),
    11: Q('C', 'Jak utworzyć archiwum bez pliku na dysku?', ['Nie da się', 'Przez Files.createTempFile()', 'ZipOutputStream na ByteArrayOutputStream', 'Przez new ZipFile("")'], 'Wynik to tablica bajtów, którą można wysłać. Przy dużych plikach pisz prosto do odpowiedzi.'),
    12: Q('D', 'Jak dopisać plik do istniejącego archiwum przez ZipOutputStream?', ['putNextEntry() na starym pliku', 'Otworzyć stary plik z opcją APPEND', 'Wywołać addEntry()', 'Przepisać stare wpisy razem z nowym'], 'APPEND dałby plik z dwoma spisami, z których widać ostatni. Prościej użyć FileSystems.newFileSystem().'),
    13: Q('B', 'Archiwum od użytkownika może rozpakować się do 50 GB. Co zrobić?', ['Sprawdzić entry.getSize() i zaufać', 'Liczyć bajty podczas czytania i przerwać po limicie', 'Czytać przez readAllBytes()', 'Rozpakować w osobnym wątku'], 'Rozmiar w nagłówku wpisał autor archiwum. readAllBytes() od razu zapełni pamięć.'),
    14: Q('A', 'Co czyta in.readAllBytes() na ZipInputStream po getNextEntry()?', ['Tylko bieżący plik z archiwum', 'Całe archiwum', 'Nazwę pliku', 'Wszystkie pozostałe pliki naraz'], 'Dla wpisu strumień zachowuje się tak, jakby się na nim kończył.'),
    15: Q('C', 'Co z closeEntry() przy odczycie?', ['Bez niego będzie wyjątek', 'Zamyka cały strumień', 'Można pominąć, getNextEntry() zrobi to samo', 'Usuwa wpis z archiwum'], 'getNextEntry() sam kończy poprzedni wpis, nawet nieprzeczytany.'),
    16: Q('C', 'Jak przejść po wszystkich plikach katalogu z podkatalogami?', ['Files.list(dir)', 'Files.readAllLines(dir)', 'Files.walk(dir)', 'dir.toString()'], 'Files.list() pokaże tylko jeden poziom. Strumień z walk() zamknij przez try.'),
    17: Q('B', 'Jak sprawdzić, czy wpis to plik .txt?', ['name.contains("txt")', 'name.toLowerCase().endsWith(".txt")', 'name.startsWith("txt")', 'name.equals(".txt")'], 'contains() złapie też txt-raport.exe. toLowerCase() obsłuży C.TXT.'),
    18: Q('D', 'Które dane skompresują się najlepiej?', ['Zdjęcie JPG', 'Losowe bajty', 'Plik MP4', 'Dziennik z podobnymi liniami'], 'Kompresja szuka powtórzeń. Zdjęcia i filmy są już skompresowane.'),
    19: Q('B', 'Jak sprawdzić, czy całe archiwum jest dobre?', ['Sprawdzić końcówkę .zip', 'Przeczytać każdy wpis do końca', 'Sprawdzić, czy rozmiar jest większy od zera', 'Policzyć wpisy'], 'Zła zawartość wyjdzie dopiero przy rozpakowaniu, jako ZipException.'),
    20: Q('B', 'Co wypisze:', ['wyjątek', 'null', 'pusty', '0'], 'Puste archiwum jest poprawne, tylko nie ma w nim wpisów.', M(PACK, 'byte[] zip = pack();\nZipInputStream in = new ZipInputStream(new ByteArrayInputStream(zip));\nSystem.out.println(in.getNextEntry());')),
    21: Q('A', 'Czym ZIP różni się od GZIP?', ['ZIP mieści wiele plików z nazwami', 'ZIP nie kompresuje', 'GZIP działa tylko na komputerach z Windowsem', 'GZIP pozwala ustawić hasło'], 'GZIP kompresuje jeden strumień. Dlatego na Linuksie łączy się go z programem tar: .tar.gz.'),
    22: Q('A', 'Pobierasz jeden plik z dużego archiwum na dysku. Co jest najwygodniejsze?', ['ZipFile i getEntry(nazwa)', 'ZipInputStream i czytanie od początku', 'Rozpakowanie wszystkiego', 'Files.readString()'], 'ZipFile czyta spis na końcu archiwum i skacze prosto do pliku.'),
    23: Q('B', 'Archiwum przychodzi przez sieć i nie zapisujesz go na dysk. Co wybrać?', ['ZipFile', 'ZipInputStream', 'FileSystems.newFileSystem()', 'Files.walk()'], 'Pozostałe potrzebują pliku. Strumień można czytać na bieżąco, po kolei.'),
    24: Q('D', 'zip.getEntry("x.txt"), a wpisu nie ma. Co dostaniesz?', ['Wyjątek', 'Pusty wpis', 'Pierwszy wpis', 'null'], 'Sprawdź to przed getInputStream(), bo inaczej będzie NullPointerException.'),
    25: Q('A', 'Wywołujesz out.write() bez putNextEntry(). Co się stanie?', ['ZipException: no current ZIP entry', 'Powstanie plik bez nazwy', 'Bajty trafią do ostatnio zamkniętego pliku', 'Nic'], 'Tak samo będzie po closeEntry(), zanim otworzysz następny wpis.'),
    26: Q('D', 'Co wypisze:', ['1', '3', '0', '2'], 'getNextEntry() sam przechodzi do następnego pliku, więc brak closeEntry() nie przeszkadza.', M(PACK, 'ZipInputStream in = new ZipInputStream(new ByteArrayInputStream(pack("a", "b")));\nint count = 0;\nwhile (in.getNextEntry() != null) count++;\nSystem.out.println(count);')),
    27: Q('D', 'Dodajesz do archiwum drugi raz wpis a.txt. Co się stanie?', ['Nadpisze pierwszy', 'Doda się pod nazwą a(1).txt', 'Zostanie pominięty', 'ZipException: duplicate entry'], 'Zbierz nazwy w zbiorze i zmień powtórzone, zanim zaczniesz pakować.'),
    28: Q('B', 'Czemu target.startsWith(root) sprawdza się po normalize()?', ['normalize() tworzy katalog', 'Bez tego /cel/../zly nadal zaczyna się od /cel', 'normalize() usuwa polskie litery', 'startsWith() działa tylko na krótkich ścieżkach'], 'normalize() usuwa .. i pokazuje, dokąd ścieżka naprawdę prowadzi.'),
    29: Q('C', 'Czemu nie porównywać ścieżek jako tekstów?', ['Teksty są wolniejsze', 'Ścieżki nie mają tekstu', '„/dane/cel2” też zaczyna się od „/dane/cel”', 'Tekst gubi ukośniki'], 'Path.startsWith() porównuje całe części ścieżki, więc odrzuci cel2.'),
    30: Q('B', 'Kiedy potrzebny jest wpis o nazwie logs/?', ['Zawsze przed plikami z logs', 'Gdy katalog ma być pusty', 'Nigdy, ZIP nie zna katalogów', 'Gdy plik jest duży'], 'Dla logs/a.txt katalog wynika z nazwy pliku.'),
    31: Q('A', '10 MB zer w archiwum zajęło 10 KB. O czym to świadczy?', ['Mały plik może rozpakować się do ogromnego', 'Archiwum jest uszkodzone', 'Część danych zginęła', 'Zera nie są zapisywane na dysku'], 'Na tym polega bomba ZIP. Rozmiar przesłanego pliku nic nie mówi o wyniku.'),
    32: Q('B', 'Czytasz archiwum strumieniem i getSize() zwraca -1. Co to znaczy?', ['Wpis jest pusty', 'Rozmiar jest zapisany dopiero za danymi', 'Archiwum jest uszkodzone', 'Wpis jest katalogiem'], 'Po przeczytaniu wpisu wartość się pojawi. ZipFile zna ją od razu ze spisu.'),
    33: Q('D', 'Chcesz usunąć jeden plik z archiwum. Co zrobić?', ['zip.remove("a.txt")', 'Zapisać pusty wpis', 'closeEntry() na tym wpisie', 'Otworzyć je przez newFileSystem() i użyć Files.delete()'], 'Java przebuduje archiwum przy zamknięciu. Ręcznie trzeba by przepisać wszystkie pozostałe wpisy.'),
    34: Q('B', 'Tekst ma 1000 B, a po spakowaniu 250 B. Ile zaoszczędzono?', ['25%', '75%', '50%', '250%'], 'Zostało 25%, więc oszczędność to 100% − 25%.'),
    35: Q('A', 'Czemu dwa wątki nie mogą naraz dodawać plików do jednego ZipOutputStream?', ['Otwarty może być tylko jeden wpis', 'Wątki nie mogą używać plików', 'ZIP ma limit dwóch otwartych plików', 'Kompresja wyłącza wątki'], 'Przygotuj dane równolegle, a zapisuj w jednym wątku.'),
    36: Q('A', 'Wywołujesz bytes.toByteArray() przed zamknięciem ZipOutputStream. Jaki będzie skutek?', ['Archiwum bez spisu plików, którego wiele programów nie otworzy', 'Wszystko będzie dobrze', 'Tablica będzie pusta', 'Wyjątek przy toByteArray()'], 'Spis powstaje przy close() lub finish(). Pobierz bajty po bloku try.'),
    37: Q('A', 'Czym jest plik .jar?', ['Archiwum ZIP z klasami i manifestem', 'Programem dla Windowsa', 'Zaszyfrowanym kodem', 'Plikiem GZIP'], 'Możesz obejrzeć go zwykłym programem do ZIP-ów albo poleceniem jar tf.'),
    38: Q('C', 'Pakujesz na Windowsie i nazwy mają postać docs\\a.txt. Co będzie na Linuksie?', ['Katalog docs, a w nim plik a.txt', 'Archiwum się nie otworzy', 'Możliwy plik o nazwie docs\\a.txt', 'Plik a.txt bez katalogu'], 'W ZIP-ie separatorem jest /. Zamień znak przed utworzeniem ZipEntry.'),
    39: Q('B', 'Skąd wziąć nazwę wpisu przy pakowaniu katalogu?', ['path.toString()', 'dir.relativize(path)', 'path.getFileName()', 'path.toAbsolutePath()'], 'Sama nazwa pliku zgubi podkatalogi, a pełna ścieżka zdradzi układ twojego dysku.'),
    40: Q('C', 'Archiwum tworzysz w katalogu, który pakujesz. Co może pójść źle?', ['Nic', 'Pliki się usuną', 'Archiwum spróbuje spakować samo siebie', 'Zmienią się uprawnienia'], 'Zapisz je obok albo pomiń w filtrze.'),
    41: Q('C', 'Files.copy(path, out) po putNextEntry(). Co robi?', ['Kopiuje archiwum', 'Zamyka archiwum', 'Zapisuje zawartość pliku do bieżącego wpisu', 'Tworzy nowy wpis'], 'Kopiuje małymi porcjami, więc duży plik nie zajmie pamięci.'),
    42: Q('A', 'Files.copy(in, target), a plik już istnieje. Co się stanie?', ['FileAlreadyExistsException', 'Plik zostanie nadpisany', 'Dane dopiszą się na końcu', 'Nic, wpis zostanie pominięty'], 'Nadpisanie włącza StandardCopyOption.REPLACE_EXISTING. Zdecyduj o tym świadomie.'),
    43: Q('A', 'Owijasz ZipInputStream w BufferedReader i zamykasz go po pierwszym pliku. Co dalej?', ['Następny getNextEntry() rzuci wyjątek', 'Odczytasz drugi plik', 'Wrócisz do pierwszego pliku', 'Zamknie się tylko jeden wpis'], 'Zamknięcie czytnika zamyka cały strumień pod spodem. Użyj readAllBytes().'),
    44: Q('B', 'Co ustawia setLevel(9)?', ['Liczbę plików w archiwum', 'Najmocniejszą i najwolniejszą kompresję', 'Najszybszą kompresję', 'Hasło z dziewięciu znaków'], 'Zysk wobec domyślnego poziomu bywa mały. Poziom 0 nie kompresuje wcale.'),
    45: Q('A', 'Pakujesz 1000 zdjęć JPG. Jaki poziom kompresji ma sens?', ['Niski, bo zdjęcia już są skompresowane', 'Najwyższy, będzie dużo mniej', 'Dowolny, zawsze zyskasz połowę', 'Żaden, JPG nie można pakować'], 'Archiwum przyda się, by mieć jeden plik. Rozmiar prawie się nie zmieni.'),
    46: Q('C', 'Zwykły plik tekstowy zmieniono na dane.zip. Co zrobi new ZipFile(plik)?', ['Otworzy puste archiwum', 'Pokaże jeden wpis', 'Rzuci ZipException', 'Zwróci null'], 'Końcówka nic nie zmienia. ZipInputStream dałby tu od razu null, jak dla pustego archiwum.'),
    47: Q('D', 'Od jakich znaków zaczyna się niepuste archiwum ZIP?', ['ZIP', '{', 'ac ed', 'PK'], 'To inicjały autora formatu, Phila Katza. Tak samo zaczynają się pliki .jar i .docx.'),
    48: Q('D', 'Co wypisze:', ['false false', 'true false', 'false true', 'true true'], 'Tekst „/dane/cel2/x” zaczyna się od „/dane/cel”, a Path.of("a/b") od Path.of("a").', M('', 'boolean text = "/dane/cel2/x".startsWith("/dane/cel");\nboolean path = Path.of("a/b").startsWith(Path.of("a"));\nSystem.out.println(text + " " + path);')),
    49: Q('D', 'W nazwie wpisu może być /etc/passwd, czyli pełna ścieżka. Co zrobi root.resolve(nazwa) na Linuksie?', ['Doda ją do root', 'Rzuci wyjątek', 'Usunie pierwszy ukośnik', 'Zwróci samo /etc/passwd'], 'Pełna ścieżka zastępuje root. Sprawdzenie startsWith(root) wyłapie także ten przypadek.'),
    50: Q('B', 'Klient pobiera archiwum z 500 plikami z serwera. Jak je wysłać?', ['Zbudować całe w pamięci', 'Pisać ZipOutputStream prosto do odpowiedzi', 'Wysłać 500 odpowiedzi', 'Zapisać je w bazie'], 'Pamięć zajmie tylko mały bufor. Rozmiaru nie znasz z góry, więc przeglądarka nie pokaże procentów.'),
    51: Q('B', 'Pracujesz na new ZipFile(plik) i na Windowsie nie możesz potem usunąć archiwum. Czemu?', ['Plik jest za duży', 'ZipFile nie został zamknięty', 'ZIP chroni przed usunięciem', 'Trzeba uprawnień administratora'], 'Użyj try z zasobami. Otwarty plik jest na Windowsie zablokowany.'),
    52: Q('B', 'Co przechowuje entry.getCrc()?', ['Hasło', 'Sumę kontrolną zawartości', 'Liczbę plików w całym archiwum', 'Poziom kompresji'], 'Pozwala wykryć przypadkowe uszkodzenie. Przed celowym podmienieniem nie chroni.'),
    53: Q('A', 'Dwa pliki mają ten sam rozmiar. Czy są takie same?', ['Niekoniecznie, trzeba porównać zawartość', 'Tak', 'Tak, jeśli mają tę samą końcówkę', 'Nie, nigdy'], 'Files.mismatch(a, b) zwraca -1, gdy zawartość jest równa.'),
    54: Q('C', 'Rozpakowanie zgłosiło błąd na dziesiątym pliku. Co z dziewięcioma poprzednimi?', ['Zostaną cofnięte', 'Są uszkodzone', 'Leżą na dysku i trzeba je posprzątać', 'Trafią do kosza'], 'Rozpakuj do nowego katalogu i przenieś go na miejsce dopiero po sukcesie.'),
    55: Q('C', 'Plik .docx otwarty przez ZipFile. Co zobaczysz?', ['Wyjątek', 'Tekst dokumentu', 'Listę plików XML i obrazów', 'Jeden wpis'], 'Dokumenty Worda i Excela to archiwa ZIP z plikami XML.'),
    56: Q('A', 'Polskie litery w nazwach wpisów. Jakiego kodowania użyje domyślnie Java?', ['UTF-8', 'Windows-1250', 'ASCII', 'Kodowania systemu'], 'Stare archiwa z Windowsa mogą mieć inne. Podasz je jako drugi argument ZipInputStream.'),
    57: Q('A', 'Otwierasz stare archiwum i dostajesz błąd nazwy wpisu. Co sprawdzić?', ['Kodowanie nazw, np. IBM852', 'Rozmiar plików', 'Datę utworzenia', 'Liczbę wpisów'], 'new ZipInputStream(in, Charset.forName("IBM852")) poradzi sobie z polskimi nazwami z dawnych programów.'),
    58: Q('D', 'Archiwum w archiwum w archiwum. Czemu to groźne przy automatycznym rozpakowaniu?', ['Java tego nie obsługuje', 'Zmieniają się nazwy', 'Pliki tracą daty', 'Każdy poziom może wielokrotnie powiększyć dane'], 'Ustal największą głębokość i wspólny limit bajtów dla całości.'),
    59: Q('B', 'Jaki limit oprócz rozmiaru warto ustawić dla cudzych archiwów?', ['Długość tekstu w plikach', 'Liczbę plików', 'Liczbę polskich znaków', 'Poziom kompresji'], 'Milion pustych plików też potrafi zablokować dysk, choć nic nie ważą.'),
    60: Q('A', 'Użytkownik przesyła awatary w ZIP-ie. Jak nazwać pliki na serwerze?', ['Nadać własne nazwy, np. UUID', 'Wziąć nazwy z archiwum', 'Dodać do nazwy hasło użytkownika', 'Użyć daty z archiwum'], 'Nazwa z archiwum to dane od obcego. Własna nazwa usuwa też problem powtórzeń.'),
    61: Q('C', 'Po rozpakowaniu cudzego archiwum serwer uruchamia pliki z tego katalogu. Co jest nie tak?', ['Rozpakowanie jest wolne', 'Pliki mają złe daty', 'Atakujący może podłożyć własny program', 'Nic, samo sprawdzenie ścieżki wystarczy'], 'Trzymaj takie pliki tam, gdzie nic nie jest uruchamiane, i sprawdzaj ich rodzaj.'),
    62: Q('C', 'Co robi in.transferTo(out) między dwoma archiwami?', ['Kopiuje całe archiwum', 'Kopiuje nazwę wpisu', 'Przepisuje zawartość bieżącego wpisu', 'Zamyka oba strumienie'], 'Nazwę ustawiasz przez putNextEntry() na strumieniu docelowym.'),
    63: Q('C', 'Czemu przy przepisywaniu archiwum lepiej tworzyć new ZipEntry(nazwa) niż przekazać stary wpis?', ['Stary wpis jest już null', 'Nowy jest mniejszy', 'Stary pamięta rozmiar, który może się już nie zgadzać', 'Java zabrania użyć go drugi raz'], 'Po ponownej kompresji rozmiar może być inny i dostaniesz ZipException.'),
    64: Q('B', 'Kopia zapasowa ma mieć w nazwie datę i godzinę. Która nazwa jest bezpieczna?', ['backup 10:30.zip', 'backup_20260315_1030.zip', 'backup/2026/zip', 'backup?.zip'], 'Dwukropek i znak zapytania są zabronione na Windowsie. Rok z przodu daje dobrą kolejność na liście.'),
    65: Q('A', 'Kopia zapasowa powstaje co noc. Czego jeszcze trzeba?', ['Od czasu do czasu próby przywrócenia', 'Coraz wyższego poziomu kompresji', 'Krótszych nazw plików', 'Usuwania poprzedniej kopii przed zrobieniem nowej'], 'Kopia, której nigdy nie przywracano, może okazać się pusta lub uszkodzona.'),
    66: Q('C', 'Które słowo oznacza utworzenie krótszego zapisu tych samych danych?', ['Szyfrowanie', 'Serializacja', 'Kompresja', 'Walidacja'], 'W ZIP-ie jest bezstratna: po rozpakowaniu dostajesz dokładnie te same bajty.'),
    67: Q('A', 'Czy ZIP bez hasła chroni zawartość?', ['Nie, każdy ją odczyta', 'Tak, bo dane są skompresowane', 'Tak, bo nie widać tekstu', 'Nie, ale ukrywa nazwy plików'], 'Do ochrony potrzebne jest szyfrowanie. W ZIP-ie z hasłem nazwy plików zwykle nadal widać.'),
    68: Q('B', 'Szyfrujesz i kompresujesz plik. Co zrobić najpierw?', ['Zaszyfrować', 'Skompresować', 'Kolejność nie ma znaczenia', 'Zrobić to dwa razy'], 'Zaszyfrowane dane wyglądają jak losowe i już się nie skompresują.'),
    69: Q('B', 'Zamiast szyfrowania ktoś zmienia każdy bajt operacją XOR z jednym kluczem 42. Co o tym myślisz?', ['Bardzo bezpieczne', 'Łatwo to odwrócić, to nie jest ochrona', 'Bezpieczne, jeśli klucz jest większy od 100', 'Uszkadza dane na zawsze'], 'Jest tylko 256 możliwych kluczy. Użyj AES-GCM albo biblioteki z AES dla ZIP-a.'),
    70: Q('A', 'FileSystems.newFileSystem(zip) daje dostęp do archiwum. Jak odczytać z niego plik?', ['Files.readString(fs.getPath("a.txt"))', 'Files.readString(Path.of("a.txt"))', 'fs.getFile("a.txt").readString(UTF_8)', 'new FileReader("a.txt")'], 'Path.of() wskazuje na zwykły dysk. Ścieżkę musi dać system plików archiwum.'),
    71: Q('A', 'Kiedy zmiany zrobione przez newFileSystem() trafiają do archiwum?', ['Przy zamknięciu systemu plików', 'Po każdym Files.writeString()', 'Dopiero po ponownym uruchomieniu', 'Nigdy, jest tylko do odczytu'], 'Dlatego otwieraj go w try z zasobami.'),
    72: Q('C', 'Odczytujesz tekst z wpisu. Co podać przy zamianie bajtów na String?', ['Rozmiar', 'Nazwę wpisu z archiwum', 'Kodowanie, np. UTF-8', 'Poziom kompresji'], 'ZIP przechowuje bajty i nie wie, że to tekst. Kodowanie musi być takie jak przy zapisie.'),
    73: Q('C', 'Pobieranie przerwano i archiwum jest ucięte. Co najpewniej się stanie?', ['Wszystko się rozpakuje', 'Brakujące pliki powstaną jako puste', 'ZipFile zgłosi brak spisu na końcu', 'Java pobierze resztę'], 'Spis plików leży na końcu archiwum. Strumieniem odczytasz jeszcze pierwsze, całe wpisy.'),
    74: Q('B', 'Czemu spis plików jest na końcu, a nie na początku?', ['Przypadkiem', 'Przy zapisie dopiero wtedy znane są rozmiary i miejsca', 'Żeby go ukryć', 'Bo początek zajmuje hasło'], 'Dzięki temu archiwum można tworzyć na bieżąco, bez cofania się.'),
    75: Q('C', 'mapa1.equals(mapa2) dla Map<String, byte[]> po rozpakowaniu daje false, choć dane są te same. Czemu?', ['ZIP zmienił bajty', 'Mapy mają inną kolejność', 'Tablice porównują się jak obiekty, a nie po zawartości', 'Brakuje wpisów'], 'Porównuj wartości przez Arrays.equals().'),
    76: Q('C', 'Serwer zwraca archiwum. Jaki typ treści ustawić?', ['text/plain', 'application/json', 'application/zip', 'image/zip'], 'Nazwę pliku podaje nagłówek Content-Disposition: attachment; filename="raporty.zip".'),
    77: Q('C', 'Co wypisze:', ['a', 'null', 'b', 'wyjątek'], 'Pierwszy wpis pominięto bez czytania, a getNextEntry() i tak przeszedł do następnego.', M(PACK, 'ZipInputStream in = new ZipInputStream(new ByteArrayInputStream(pack("a", "b")));\nin.getNextEntry();\nSystem.out.println(in.getNextEntry().getName());')),
    78: Q('B', 'Który zapis pakuje plik bez wczytywania go w całości?', ['out.write(Files.readAllBytes(path))', 'Files.copy(path, out)', 'out.write(Files.readString(path).getBytes())', 'Files.readAllLines(path).forEach(...)'], 'Pozostałe trzymają cały plik w pamięci, a zapis przez tekst zepsułby zdjęcia.'),
    79: Q('C', 'Spakowałeś obraz jako new String(bytes) i po rozpakowaniu nie działa. Czemu?', ['ZIP nie obsługuje obrazów', 'Ustawiono za wysoki poziom kompresji', 'Zamiana bajtów na tekst je zepsuła', 'Brakuje closeEntry()'], 'Nie każdy ciąg bajtów to poprawny tekst UTF-8. Dane binarne przekazuj jako bajty.'),
    80: Q('D', 'Pakujesz projekt do wysłania. Które pliki pominąć?', ['src', 'pom.xml', 'README.md', 'target, .git i pliki z hasłami'], 'target da się zbudować na nowo, a hasła i historia nie powinny wyjść na zewnątrz.'),
    81: Q('A', 'relative.startsWith("target") dla ścieżki targets/a.txt. Jaki wynik da Path?', ['false, bo porównuje całe nazwy', 'true, bo tekst tak się zaczyna', 'Wyjątek', 'true, ale tylko na Windowsie'], 'Dla zwykłego tekstu byłoby true i pominąłbyś zły katalog.'),
    82: Q('C', 'Co znaczy ostrzeżenie, że Files.walk() trzeba zamknąć?', ['Usuwa pliki', 'Zmienia katalog', 'Trzyma otwarte katalogi', 'Zajmuje port'], 'Użyj try z zasobami. Na Windowsie otwartego katalogu nie da się usunąć.'),
    83: Q('B', 'Usuwasz katalog z zawartością. W jakiej kolejności?', ['Najpierw katalog, potem pliki', 'Najpierw pliki, na końcu katalog', 'Wszystko naraz jednym Files.delete()', 'Kolejność nie ma znaczenia'], 'Files.delete() odmówi dla niepustego katalogu. Pomaga sortowanie w odwrotnej kolejności.'),
    84: Q('A', 'Wpisy mają daty modyfikacji, więc dwa archiwa z tych samych plików różnią się bajtami. Jak uzyskać identyczne?', ['Ustawić stałą datę i kolejność wpisów', 'Zwiększyć poziom kompresji', 'Pakować dwa razy', 'Zmienić nazwę archiwum'], 'entry.setTime(...) i posortowane ścieżki. Przydaje się, gdy porównujesz wydania programu.'),
    85: Q('D', 'Test sprawdza pakowanie. Co porównać?', ['Rozmiary archiwów', 'Bajty archiwów', 'Daty wpisów', 'Nazwy i zawartość po rozpakowaniu'], 'Bajty archiwum zmieniają się z datą i wersją kompresji, choć dane są te same.'),
    86: Q('D', 'Jak odróżnić puste archiwum od pliku, który nie jest ZIP-em?', ['Odczytać przez ZipInputStream', 'Po końcówce', 'Nie da się', 'Otworzyć przez ZipFile'], 'Dla pustego size() zwróci 0, a dla złego pliku będzie ZipException.'),
    87: Q('D', 'Które rozwiązanie wystarczy do skompresowania jednej odpowiedzi HTTP?', ['ZipOutputStream', 'ZipFile', 'FileSystems.newFileSystem()', 'GZIP'], 'Przeglądarki rozpakowują go same. W Springu włączysz to ustawieniem server.compression.enabled.'),
    88: Q('C', 'Klasa ZipEntry przyjęła nazwę ../../zly.txt. Czy Java nie powinna jej odrzucić?', ['Odrzuci ją przy zapisie', 'Odrzuci ją przy getNextEntry()', 'Nie robi tego, sprawdzenie należy do ciebie', 'Usuwa kropki sama'], 'Nazwa to dla niej zwykły tekst. Niebezpieczny jest dopiero zapis na dysk.'),
    89: Q('D', 'Czytasz archiwum tylko w pamięci i nie zapisujesz plików. Które zagrożenie zostaje?', ['Zip Slip', 'Nadpisanie konfiguracji', 'Żadne', 'Bomba ZIP'], 'Bez zapisu nazwy z ../ nie szkodzą, ale ogromny wpis może zająć całą pamięć.'),
    90: Q('A', 'Rozpakowujesz 2 GB na serwerze z 1 GB wolnego dysku. Co zrobić wcześniej?', ['Ustalić limit i sprawdzić wolne miejsce', 'Wyłączyć kompresję', 'Rozpakować w dwóch wątkach', 'Zmienić nazwy plików'], 'Wolne miejsce poda Files.getFileStore(dir).getUsableSpace(). Pełny dysk zatrzyma też inne programy.'),
    91: Q('D', 'Która biblioteka pomoże przy formacie .tar.gz?', ['Gson', 'JUnit', 'Commons CSV', 'Apache Commons Compress'], 'JDK zna GZIP, ale nie zna formatu tar.'),
    92: Q('C', 'Co znaczy „zip END header not found”?', ['Brakuje pliku .txt', 'Hasło jest złe', 'Plik nie jest archiwum albo został ucięty', 'Archiwum jest puste'], 'Java szuka spisu na końcu pliku. Sprawdź też, czy nie pobrała się strona z błędem.'),
    93: Q('D', 'Metoda pakuje pliki i zwraca byte[]. Kiedy to zły pomysł?', ['Dla dwóch małych plików', 'W teście', 'Dla załącznika do e-maila', 'Dla gigabajtów danych'], 'Całość leży w pamięci, a tablica ma najwyżej około 2 GB. Przyjmij OutputStream jako parametr.'),
    94: Q('C', 'Czemu metoda zip(OutputStream out) jest wygodniejsza niż zip(Path file)?', ['Jest szybsza', 'Nie wymaga zamykania', 'Zapisze do pliku, pamięci albo odpowiedzi serwera', 'Sama tworzy katalogi'], 'W teście podasz ByteArrayOutputStream i nie dotkniesz dysku.'),
    95: Q('A', 'Nazwę wpisu tworzysz z tytułu wpisanego przez użytkownika: „Umowa 1/2026”. Co się stanie?', ['Ukośnik utworzy katalog „Umowa 1”', 'Nazwa zostanie bez zmian', 'ZipException', 'Ukośnik zostanie usunięty'], 'Zamień znaki / \\ : * ? na podkreślenie, zanim zrobisz z tytułu nazwę pliku.'),
    96: Q('D', 'Który fragment jest poprawnym zapisem dwóch plików?', ['put, put, write, write', 'put, write, write, close', 'write, put, write, put', 'put, write, close, put, write, close'], 'put to putNextEntry(), a close to closeEntry(). Każdy plik ma swój komplet kroków.'),
    97: Q('D', 'Rozmiar przesłanego archiwum ograniczono do 5 MB. Czy to wystarczy?', ['Tak', 'Tak, jeśli pliki są tekstowe', 'Tak, bo ZIP zmniejsza najwyżej o połowę', 'Nie, po rozpakowaniu mogą być gigabajty'], 'Powtarzalne dane kompresują się nawet około 1000 razy. Potrzebny jest drugi limit przy czytaniu.'),
    98: Q('A', 'Pusty katalog zniknął po spakowaniu i rozpakowaniu. Czemu?', ['Pakowałeś tylko pliki, bez wpisu z / na końcu', 'ZIP nie obsługuje katalogów, a tylko pliki', 'Kompresja usuwa puste rzeczy', 'Katalog miał złą nazwę'], 'Dla pustego katalogu dodaj wpis „nazwa/” i od razu go zamknij.'),
    99: Q('B', 'Na liście wpisów jest „__MACOSX/._a.txt”. Co to jest?', ['Wirus', 'Dodatkowe dane z komputera Apple', 'Uszkodzony plik', 'Hasło'], 'Nie jest potrzebne. Przy liczeniu lub imporcie plików warto takie wpisy pomijać.'),
    100: Q('B', 'Co sprawdzić przed zapisem pliku z cudzego archiwum?', ['Tylko końcówkę', 'Ścieżkę, liczbę bajtów i liczbę plików', 'Tylko rozmiar archiwum', 'Datę utworzenia'], 'Ścieżka chroni przed Zip Slip, a limity przed bombą ZIP.'),
  },
  grafiki: [
    { plik: 'q-klasy', pytania: [2, 21, 22, 23, 33, 46, 86], svg: ['warstwy', { title: 'Której klasy użyć?',
      alt: 'ZipOutputStream zapis, ZipInputStream strumień po kolei, ZipFile wybrany plik z dysku, newFileSystem zmiana, GZIP jeden plik.',
      rows: [{ name: 'ZipOutputStream', desc: 'nowe archiwum, plik po pliku', tag: 'zapis', tone: 'host' }, { name: 'ZipInputStream', desc: 'z sieci lub pamięci, po kolei', tag: 'odczyt', tone: 'net' }, { name: 'ZipFile', desc: 'archiwum na dysku, jeden plik po nazwie', tag: 'odczyt', tone: 'net' }, { name: 'newFileSystem()', desc: 'dopisanie lub usunięcie pliku', tag: 'zmiana', tone: 'vio' }, { name: 'GZIPOutputStream', desc: 'jeden strumień, bez nazw', tag: 'inny format', tone: 'brak' }], note: 'Wszystkie są w JDK.' }] },
    { plik: 'q-slip', pytania: [8, 28, 29, 48, 49, 88], svg: ['przeplyw', { title: 'Sprawdzenie wpisu ../zly.txt',
      alt: 'resolve daje /cel/../zly.txt, normalize daje /zly.txt, startsWith zwraca false, archiwum odrzucone.',
      steps: [{ code: 'resolve()', lines: ['/cel/../zly.txt'], tone: 'host' }, { code: 'normalize()', lines: ['/zly.txt'], tone: 'vio' }, { code: 'startsWith()', lines: ['/cel? false'], tone: 'net' }, { code: 'odrzuć', lines: ['nic nie', 'zapisuj'], tone: 'no' }],
      note: 'Bez normalize() pierwszy zapis wyglądałby na bezpieczny.' }] },
    { plik: 'q-kompresja', pytania: [18, 31, 45, 97], svg: ['warstwy', { title: 'Ile zajmie archiwum?',
      alt: '10 MB zer 10 KB, 130 KB powtarzanego tekstu 0,4 KB, 100 KB losowych danych ponad 100 KB.',
      rows: [{ name: '10 MB zer', desc: 'same powtórzenia', tag: '10 KB', tone: 'no' }, { name: '130 KB tekstu', desc: 'jedno zdanie 10 000 razy', tag: '0,4 KB', tone: 'ok' }, { name: '100 KB losowych', desc: 'brak powtórzeń, jak w JPG', tag: '100 KB', tone: 'host' }], note: 'Pierwszy wiersz działa też w drugą stronę: tak powstaje bomba ZIP.' }] },
    { plik: 'q-budowa', pytania: [32, 36, 73, 74, 92], svg: ['przeplyw', { title: 'Co jest w pliku ZIP?',
      alt: 'Dane pierwszego pliku, dane drugiego, na końcu spis z nazwami, rozmiarami i miejscami.',
      steps: [{ code: 'PK a.txt', lines: ['nazwa', 'i dane'], tone: 'host' }, { code: 'PK b.txt', lines: ['nazwa', 'i dane'], tone: 'host' }, { code: 'spis plików', lines: ['nazwy, rozmiary,', 'położenie'], tone: 'net' }, { code: 'END', lines: ['gdzie zaczyna', 'się spis'], tone: 'ok' }],
      note: 'ZipFile zaczyna od końca, a ZipInputStream od początku.' }] },
    { plik: 'q-obce', pytania: [13, 59, 60, 89, 100], svg: ['warstwy', { title: 'Archiwum od obcej osoby',
      alt: 'Ścieżka, rozmiar po rozpakowaniu, liczba plików, nazwa i rodzaj pliku do sprawdzenia.',
      rows: [{ name: 'ścieżka', desc: 'czy zostaje w katalogu', tag: 'Zip Slip', tone: 'no' }, { name: 'bajty', desc: 'licznik przy czytaniu, nie getSize()', tag: 'bomba', tone: 'no' }, { name: 'liczba plików', desc: 'milion małych też szkodzi', tag: 'limit', tone: 'host' }, { name: 'nazwa', desc: 'na serwerze nadaj własną', tag: 'UUID', tone: 'ok' }], note: 'Złe archiwum odrzuć w całości i usuń to, co już zapisano.' }] },
  ],
};
