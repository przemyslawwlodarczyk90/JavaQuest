// 04/14 Wyjatki plikowe
const M = (klasy, main) => 'import java.io.*;\nimport java.nio.file.*;\nimport java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n';
const F = ['io.IOException', 'nio.file.Files', 'nio.file.Path'];
const X = (...n) => n.map(x => 'nio.file.' + x + 'Exception');
const main = (body, wyj = 'IOException') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Praca z plikami zależy od rzeczy, nad którymi nie panujesz: pliku może nie być, ktoś może go blokować, dysk może się zapełnić. Pokażę, jakie wyjątki wtedy lecą, co z nich wyczytać i jak na nie rozsądnie reagować.' },
    { naglowek: 'Czym jest IOException — i czym NIE jest', nowyNaglowek: 'IOException i jego rodzina', tekst: '`IOException` to wspólny typ błędów wejścia i wyjścia. Kompilator każe go obsłużyć: przez `catch` albo `throws`.\n\nBrak pliku ma w Javie dwa różne wyjątki:\n- `FileNotFoundException`: ze starszych klas, np. `FileReader`,\n- `NoSuchFileException`: z klasy `Files`.\n\nNie są spokrewnione inaczej niż przez `IOException`, więc `catch` na jeden nie złapie drugiego.' },
    { naglowek: 'Stare API jako ochroniarz mówiący tylko „nie wejdziesz”, nowe API jako ochroniarz z powodem', nowyNaglowek: 'Dwaj ochroniarze', tekst: 'Pierwszy ochroniarz na każdy problem odpowiada „nie wejdziesz”. Drugi mówi konkretnie: „tych drzwi tu nie ma” albo „nie masz przepustki”. Pierwszy to `FileReader`, drugi to `Files`. Tylko z drugim wiesz, co zrobić dalej.' },
    { naglowek: 'Dwie równoległe hierarchie wyjątków', nowyNaglowek: 'Drzewo wyjątków', tekst: 'Im niżej w drzewie, tym dokładniejsza informacja:', kod: `IOException
 +- FileNotFoundException            java.io: jeden na wszystko
 +- FileSystemException              java.nio.file
     +- NoSuchFileException          nie ma pliku lub katalogu
     +- AccessDeniedException        brak praw
     +- FileAlreadyExistsException   nazwa zajęta
     +- DirectoryNotEmptyException   katalog nie jest pusty
     +- NotDirectoryException        to nie katalog`, grafika: { plik: 'dwa-api', svg: ['warstwy', {
      title: 'Ten sam kłopot, dwa rodzaje wyjątków',
      alt: 'FileReader zawsze rzuca FileNotFoundException, Files rozróżnia brak pliku i brak praw.',
      rows: [{ name: 'FileReader', desc: 'nie ma pliku', tag: 'FileNotFound', tone: 'host' }, { name: 'FileReader', desc: 'jest, ale brak praw', tag: 'FileNotFound', tone: 'no' }, { name: 'Files', desc: 'nie ma pliku', tag: 'NoSuchFile', tone: 'ok' }, { name: 'Files', desc: 'jest, ale brak praw', tag: 'AccessDenied', tone: 'ok' }],
      note: 'Pełne nazwy kończą się na Exception.' }] } },
    { naglowek: 'Stare API: FileNotFoundException', nowyNaglowek: 'Starsze klasy', tekst: 'Nazwa „File not found” bywa myląca. Ten sam wyjątek dostaniesz, gdy plik istnieje, ale nie masz do niego praw albo podałeś katalog. Różni się tylko tekst, i to po polsku lub angielsku, zależnie od systemu.', kod: `try (FileReader reader = new FileReader("brak.txt")) {
    reader.read();
} catch (FileNotFoundException e) {
    System.out.println(e.getMessage());
    // brak.txt (Nie można odnaleźć określonego pliku)
}` },
    { naglowek: 'Praktyczny przypadek: precyzyjna obsługa różnych przyczyn błędu', nowyNaglowek: 'Praktyka: różne reakcje', tekst: 'Brak pliku z ustawieniami to normalna sytuacja przy pierwszym uruchomieniu. Brak praw to problem, o którym trzeba powiedzieć.', kod: `static String wczytajUstawienia(Path plik) throws IOException {
    try {
        return Files.readString(plik);
    } catch (NoSuchFileException e) {
        return "jezyk=pl"; // pierwsze uruchomienie: domyślne
    }
    // pozostałe błędy lecą dalej, do kogoś, kto wie, co zrobić
}` },
    { naglowek: 'Co dzieje się przy łapaniu wyjątków od najbardziej do najmniej szczegółowego', nowyNaglowek: 'Który catch zadziała?', tekst: '1. Java sprawdza bloki `catch` od góry.\n2. Zadziała pierwszy pasujący i tylko on.\n3. `catch (IOException e)` pasuje do każdego wyjątku plikowego, więc stoi na końcu.\n4. Postawiony na początku daje błąd kompilacji, bo dalsze bloki nigdy by nie zadziałały.' },
    { naglowek: 'java.io i java.nio.file to dwie NIEZALEŻNE rodziny wyjątków', nowyNaglowek: 'Pułapka przy zamianie klas', tekst: 'Zamieniasz `new FileReader(...)` na `Files.newBufferedReader(...)` i zostawiasz `catch (FileNotFoundException e)`. Kod się skompiluje, o ile gdzieś obsługujesz `IOException`. Ale ten `catch` nigdy już nie zadziała, bo `Files` rzuca `NoSuchFileException`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Pierwsze uruchomienie programu bez pliku ustawień.\n- Plik otwarty w Excelu, którego nie da się nadpisać.\n- Wczytanie stu plików, z których trzy są zepsute.\n- Komunikat dla użytkownika zamiast ściany tekstu z wyjątku.' },
    { naglowek: 'Pułapka: łapanie ogólnego IOException zamiast konkretnych podtypów', nowyNaglowek: 'Pułapka: getMessage() to tylko ścieżka', tekst: 'Wyjątki z `Files` najczęściej mają w komunikacie samą ścieżkę. O tym, co się stało, mówi nazwa klasy. Wypisanie samego `getMessage()` daje więc „Błąd: dane.txt” i nic więcej.', grafika: { plik: 'komunikat', svg: ['warstwy', {
      title: 'Co wypisać, gdy nie ma pliku dane.txt?',
      alt: 'getMessage daje samą ścieżkę, toString nazwę klasy i ścieżkę, własny tekst jest dla użytkownika.',
      rows: [{ name: 'e.getMessage()', desc: 'dane.txt', tag: 'za mało', tone: 'no' }, { name: 'e.toString()', desc: 'java.nio.file.NoSuchFileException: dane.txt', tag: 'do logu', tone: 'ok' }, { name: 'własny tekst', desc: 'Nie ma pliku dane.txt', tag: 'dla ludzi', tone: 'net' }],
      note: 'Do logu najlepiej zapisać cały wyjątek, razem ze stosem wywołań.' }] } },
    { naglowek: 'Łapanie tylko ogólnego IOException', nowyNaglowek: 'Komunikat, który nic nie mówi', tekst: 'Użytkownik zobaczy „Błąd: dane.txt”. Nie wie, czy pliku nie ma, czy brakuje mu praw.', kod: `try {
    Files.readString(Path.of("dane.txt"));
} catch (IOException e) {
    System.out.println("Błąd: " + e.getMessage()); // Błąd: dane.txt
}` },
    { naglowek: 'Naprawa: konkretne typy PRZED ogólnym IOException', nowyNaglowek: 'Naprawa: najpierw konkretne', tekst: 'Osobno łap tylko te przypadki, w których robisz coś innego. Na końcu zostaw `IOException` i wypisz całe `e`, a nie samą wiadomość.', kod: `try {
    Files.readString(Path.of("dane.txt"));
} catch (NoSuchFileException e) {
    System.out.println("Nie ma pliku " + e.getFile());
} catch (AccessDeniedException e) {
    System.out.println("Brak dostępu do " + e.getFile());
} catch (IOException e) {
    System.out.println("Błąd odczytu: " + e); // nazwa klasy i opis
}` },
    { naglowek: 'Kiedy które API wyjątków', nowyNaglowek: 'Złapać czy puścić dalej?', tekst: '- Umiesz coś naprawić, np. użyć wartości domyślnej: złap.\n- Nie umiesz: dopisz `throws IOException` i oddaj wyżej.\n- Chcesz dodać informację: opakuj we własny wyjątek i podaj stary jako przyczynę.\n- Pusty `catch { }`: prawie nigdy. Program będzie udawał, że się udało.' },
    { naglowek: 'Katalog: kluczowe wyjątki plikowe', nowyNaglowek: 'Co można wyczytać z wyjątku', tekst: 'Wyjątki z `java.nio.file` mają wspólne metody:\n- `getFile()`: ścieżka jako `String`,\n- `getOtherFile()`: druga ścieżka, np. przy kopiowaniu, albo `null`,\n- `getReason()`: opis z systemu, często `null`.\n\nKiedy co poleci:\n- `NoSuchFileException`: brak pliku albo katalogu na ścieżce,\n- `AccessDeniedException`: brak praw, plik tylko do odczytu, a na Windows też próba odczytu katalogu,\n- `FileAlreadyExistsException`: `createFile()`, `copy()` i `move()` na zajętą nazwę,\n- `DirectoryNotEmptyException`: usuwanie pełnego katalogu,\n- samo `FileSystemException`: np. plik używany przez inny program.', kod: `Path zrodlo = Path.of("raport.txt");
Path cel = Path.of("archiwum", "raport.txt");
try {
    Files.copy(zrodlo, cel);
} catch (NoSuchFileException e) {
    // brakuje źródła albo katalogu archiwum
    System.out.println(e.getFile() + " -> " + e.getOtherFile());
} catch (FileAlreadyExistsException e) {
    System.out.println("Już jest: " + e.getFile());
} catch (IOException e) {
    throw new UncheckedIOException("Kopia nieudana", e); // przyczyna zostaje
}` },
    { naglowek: 'Podsumowanie', tekst: 'Wszystkie wyjątki plikowe to rodzaje `IOException`. Klasa `Files` rzuca dokładne, np. `NoSuchFileException`, a starsze klasy jeden `FileNotFoundException`. Łap od konkretnych do ogólnych i tylko tam, gdzie umiesz zareagować. Sama wiadomość to często tylko ścieżka, więc do logu zapisuj cały wyjątek.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Otwórz brakujący plik przez FileReader. Złap wyjątek i wypisz getMessage() oraz całe e. Czym się różnią?', hint: 'FileNotFoundException. Całe e zawiera jeszcze nazwę klasy.', solution: imp('io.FileNotFoundException', 'io.FileReader', 'io.IOException') + main(`try (FileReader reader = new FileReader("brak_pliku.txt")) {
    reader.read();
} catch (FileNotFoundException e) {
    System.out.println(e.getMessage()); // ścieżka i opis w języku systemu
    System.out.println(e);              // z przodu nazwa klasy
}`) },
    2: { prompt: 'Otwórz przez FileReader brakujący plik, a potem katalog. Łap IOException i wypisz nazwę klasy. Czy da się odróżnić te przypadki?', hint: 'getClass().getSimpleName() będzie takie samo: FileNotFoundException.', solution: imp('io.FileReader', 'io.IOException', 'nio.file.Files', 'nio.file.Path') + `static void open(Path path) {
    try (FileReader reader = new FileReader(path.toFile())) {
        reader.read();
    } catch (IOException e) {
        System.out.println(e.getClass().getSimpleName());
    }
}

` + main(`Path dir = Files.createTempDirectory("zad");
open(dir.resolve("brak.txt")); // FileNotFoundException
open(dir);                     // też FileNotFoundException, choć katalog istnieje
Files.delete(dir);`) },
    3: { prompt: 'Odczytaj brakujący plik przez Files.readString(). Wypisz z wyjątku getMessage(), getFile(), getReason() i nazwę klasy.', hint: 'Wiadomość to sama ścieżka, a getReason() da null. Resztę mówi nazwa klasy.', solution: imp(...F, ...X('NoSuchFile')) + main(`try {
    Files.readString(Path.of("brak_pliku.txt"));
} catch (NoSuchFileException e) {
    System.out.println(e.getMessage()); // brak_pliku.txt
    System.out.println(e.getFile());    // brak_pliku.txt
    System.out.println(e.getReason());  // null
    System.out.println(e.getClass().getSimpleName()); // NoSuchFileException
}`) },
    4: { prompt: 'Sprawdź, jaki wyjątek dla brakującego pliku dają: Files.newInputStream(), Files.size(), Files.lines() i Files.list().', hint: 'Zbierz wywołania w lambdach. Runnable nie przepuści IOException, więc użyj Callable.', solution: imp('nio.file.Files', 'nio.file.Path', 'util.List', 'util.concurrent.Callable') + main(`Path missing = Path.of("brak_pliku.txt");
List<Callable<?>> calls = List.of(
        () -> Files.newInputStream(missing), () -> Files.size(missing),
        () -> Files.lines(missing), () -> Files.list(missing));
for (Callable<?> call : calls) {
    try {
        call.call();
    } catch (Exception e) {
        System.out.println(e.getClass().getSimpleName()); // cztery razy NoSuchFileException
    }
}`, '') },
    5: { prompt: 'Zapisz tekst do pliku w katalogu, którego nie ma. Złap wyjątek, utwórz katalog i zapisz ponownie.', hint: 'NoSuchFileException dotyczy też brakującego katalogu. Napraw to przez createDirectories(plik.getParent()).', solution: imp(...F, ...X('NoSuchFile')) + main(`Path dir = Files.createTempDirectory("zad");
Path file = dir.resolve("raporty/a.txt");
try {
    Files.writeString(file, "treść");
} catch (NoSuchFileException e) {
    System.out.println("tworzę katalog " + file.getParent().getFileName());
    Files.createDirectories(file.getParent());
    Files.writeString(file, "treść");
}
System.out.println(Files.readString(file)); // treść
Files.delete(file);
Files.delete(file.getParent());
Files.delete(dir);`) },
    6: { prompt: 'Ustaw plik jako tylko do odczytu i spróbuj go nadpisać przez Files.writeString() i przez FileWriter. Porównaj wyjątki. Posprzątaj także wtedy, gdy coś się nie uda.', hint: 'file.toFile().setWritable(false). Przywróć prawo zapisu w finally, bo inaczej na Windows nie usuniesz pliku.', solution: imp(...F, ...X('AccessDenied'), 'io.FileNotFoundException', 'io.FileWriter') + main(`Path file = Files.createTempFile("zad", ".txt");
file.toFile().setWritable(false);
try {
    try {
        Files.writeString(file, "nowe");
    } catch (AccessDeniedException e) {
        System.out.println("Files: brak praw");
    }
    try (FileWriter writer = new FileWriter(file.toFile())) {
        writer.write("nowe");
    } catch (FileNotFoundException e) {
        System.out.println("FileWriter: „nie znaleziono”, choć plik istnieje: " + Files.exists(file)); // true
    }
} finally {
    file.toFile().setWritable(true);
    Files.delete(file);
}`) },
    7: { prompt: 'Utwórz plik z treścią i wywołaj na nim Files.createFile(). Sprawdź, czy treść przetrwała. Porównaj z createNewFile() z klasy File.', hint: 'Pierwsza metoda rzuci FileAlreadyExistsException, druga zwróci false.', solution: imp(...F, ...X('FileAlreadyExists')) + main(`Path file = Files.createTempFile("zad", ".txt");
Files.writeString(file, "ważne");
try {
    Files.createFile(file);
} catch (FileAlreadyExistsException e) {
    System.out.println("już istnieje, treść: " + Files.readString(file)); // ważne
}
System.out.println(file.toFile().createNewFile()); // false
Files.delete(file);`) },
    8: { prompt: 'W jednej pętli spróbuj odczytać brakujący plik, katalog i zwykły plik. Wypisz wynik dla każdego. Błąd nie może przerwać pętli.', hint: 'try z catch w środku pętli. Dla katalogu wyjątek zależy od systemu, więc łap IOException.', solution: imp(...F, 'util.List') + main(`Path dir = Files.createTempDirectory("zad");
Path file = Files.writeString(dir.resolve("a.txt"), "treść");
for (Path path : List.of(dir.resolve("brak.txt"), dir, file)) {
    try {
        System.out.println("OK " + Files.readString(path));
    } catch (IOException e) {
        System.out.println(e.getClass().getSimpleName());
    }
}
Files.delete(file);
Files.delete(dir);`) },
    9: { prompt: 'Napisz remove(plik): zwraca „usunięto”, „nie było” albo „nie można”. Sprawdź ją na pliku, drugi raz na tym samym i na niepustym katalogu.', hint: 'deleteIfExists() zwraca false dla braku, a dla pełnego katalogu rzuca DirectoryNotEmptyException.', solution: imp(...F) + `static String remove(Path path) {
    try {
        return Files.deleteIfExists(path) ? "usunięto" : "nie było";
    } catch (IOException e) {
        return "nie można: " + e.getClass().getSimpleName();
    }
}

` + main(`Path dir = Files.createTempDirectory("zad");
Path file = Files.createFile(dir.resolve("a.txt"));
System.out.println(remove(dir));  // nie można: DirectoryNotEmptyException
System.out.println(remove(file)); // usunięto
System.out.println(remove(file)); // nie było
System.out.println(remove(dir));  // usunięto`) },
    10: { prompt: 'Metoda używała FileReader i łapała FileNotFoundException. Zamień odczyt na Files.newBufferedReader() bez zmiany catch i pokaż, że przestał działać. Potem popraw.', hint: 'Files rzuca NoSuchFileException. Obsłużony będzie dopiero, gdy zmienisz typ w catch.', solution: imp(...F, ...X('NoSuchFile'), 'io.BufferedReader', 'io.FileNotFoundException') + `static String wrong(Path file) throws IOException {
    try (BufferedReader reader = Files.newBufferedReader(file)) {
        return reader.readLine();
    } catch (FileNotFoundException e) { // kompiluje się, ale nigdy nie zadziała
        return "domyślne";
    }
}

static String fixed(Path file) throws IOException {
    try (BufferedReader reader = Files.newBufferedReader(file)) {
        return reader.readLine();
    } catch (NoSuchFileException e) {
        return "domyślne";
    }
}

` + main(`Path missing = Path.of("brak_pliku.txt");
try {
    wrong(missing);
} catch (IOException e) {
    System.out.println("uciekł: " + e.getClass().getSimpleName()); // NoSuchFileException
}
System.out.println(fixed(missing)); // domyślne`) },
    11: { prompt: 'Napisz read(plik), która zwraca treść albo zdanie dla użytkownika: osobne dla braku pliku, braku praw i innych błędów. Sprawdź na zwykłym pliku, brakującym i pliku ze złym kodowaniem.', hint: 'Kolejność: NoSuchFileException, AccessDeniedException, IOException. Zły UTF-8 to MalformedInputException, też rodzaj IOException.', solution: imp(...F, ...X('NoSuchFile', 'AccessDenied')) + `static String read(Path file) {
    try {
        return Files.readString(file);
    } catch (NoSuchFileException e) {
        return "Nie ma pliku " + file.getFileName();
    } catch (AccessDeniedException e) {
        return "Nie masz dostępu do pliku " + file.getFileName();
    } catch (IOException e) {
        return "Nie udało się odczytać pliku (" + e.getClass().getSimpleName() + ")";
    }
}

` + main(`Path file = Files.createTempFile("zad", ".txt");
Files.writeString(file, "treść");
System.out.println(read(file));                    // treść
System.out.println(read(Path.of("brak.txt")));     // Nie ma pliku brak.txt
Files.write(file, new byte[]{(byte) 0xFF});
System.out.println(read(file));                    // ...(MalformedInputException)
Files.delete(file);`) },
    12: { prompt: 'Wczytaj ustawienia z pliku .properties. Gdy pliku nie ma, użyj domyślnych. Inne błędy mają lecieć dalej, a nie po cichu dawać wartości domyślne.', hint: 'Złap tylko NoSuchFileException. new Properties(domyslne) podpowie wartości, których brakuje w pliku.', solution: imp(...F, ...X('NoSuchFile'), 'io.Reader', 'util.Properties') + `static Properties load(Path file) throws IOException {
    Properties defaults = new Properties();
    defaults.setProperty("timeout", "30");
    defaults.setProperty("retries", "3");
    Properties properties = new Properties(defaults);
    try (Reader reader = Files.newBufferedReader(file)) {
        properties.load(reader);
    } catch (NoSuchFileException e) {
        System.out.println("brak pliku, biorę domyślne");
    }
    return properties;
}

` + main(`Path file = Files.createTempFile("zad", ".properties");
Files.writeString(file, "timeout=5\\n");
System.out.println(load(file).getProperty("timeout") + " " + load(file).getProperty("retries")); // 5 3
Files.delete(file);
System.out.println(load(file).getProperty("timeout")); // 30`) },
    13: { prompt: 'Zamiast pliku podaj katalog: spróbuj do niego zapisać i wypisać jego zawartość. Potem wywołaj Files.list() na zwykłym pliku. Jakie są wyjątki?', hint: 'Zapis do katalogu nie powiedzie się na żadnym systemie, ale typ wyjątku może być różny. list() na pliku da NotDirectoryException.', solution: imp(...F, ...X('NotDirectory'), 'util.stream.Stream') + main(`Path dir = Files.createTempDirectory("zad");
Path file = Files.createFile(dir.resolve("a.txt"));
try {
    Files.writeString(dir, "tekst");
} catch (IOException e) {
    System.out.println("zapis do katalogu: " + e.getClass().getSimpleName());
}
for (Path path : new Path[]{dir, file}) {
    try (Stream<Path> list = Files.list(path)) {
        System.out.println("elementów: " + list.count()); // 1
    } catch (NotDirectoryException e) {
        System.out.println("to nie katalog");
    }
}
Files.delete(file);
Files.delete(dir);`) },
    14: { prompt: 'Napisz copy(z, do) z jednym catch dla braku źródła i zajętego celu oraz osobnym dla reszty. Wypisz obie ścieżki, gdy są znane.', hint: 'catch (NoSuchFileException | FileAlreadyExistsException e). Metoda getOtherFile() może zwrócić null.', solution: imp(...F, ...X('NoSuchFile', 'FileAlreadyExists')) + `static void copy(Path source, Path target) {
    try {
        Files.copy(source, target);
        System.out.println("skopiowano");
    } catch (NoSuchFileException | FileAlreadyExistsException e) {
        String other = e.getOtherFile() == null ? "" : " -> " + Path.of(e.getOtherFile()).getFileName();
        System.out.println(e.getClass().getSimpleName() + ": " + Path.of(e.getFile()).getFileName() + other);
    } catch (IOException e) {
        System.out.println("inny błąd: " + e);
    }
}

` + main(`Path dir = Files.createTempDirectory("zad");
Path a = Files.createFile(dir.resolve("a.txt")), b = dir.resolve("b.txt");
copy(a, b); // skopiowano
copy(a, b); // FileAlreadyExistsException: b.txt
copy(dir.resolve("brak.txt"), dir.resolve("c.txt")); // NoSuchFileException: brak.txt
copy(a, dir.resolve("nie_ma/c.txt")); // brakuje katalogu, widać obie ścieżki
Files.delete(a);
Files.delete(b);
Files.delete(dir);`) },
    15: { prompt: 'NoSuchFileException przy kopiowaniu może oznaczać brak źródła albo brak katalogu docelowego. Napisz explain(z, do), która po wyjątku mówi, czego brakuje.', hint: 'W catch sprawdź Files.exists(źródło), a potem katalog celu.', solution: imp(...F, ...X('NoSuchFile')) + `static String explain(Path source, Path target) throws IOException {
    try {
        Files.copy(source, target);
        return "skopiowano";
    } catch (NoSuchFileException e) {
        if (!Files.exists(source)) return "brakuje źródła " + source.getFileName();
        return "brakuje katalogu " + target.getParent().getFileName();
    }
}

` + main(`Path dir = Files.createTempDirectory("zad");
Path a = Files.createFile(dir.resolve("a.txt"));
System.out.println(explain(dir.resolve("x.txt"), dir.resolve("b.txt"))); // brakuje źródła x.txt
System.out.println(explain(a, dir.resolve("kopie/a.txt")));             // brakuje katalogu kopie
Files.delete(a);
Files.delete(dir);`) },
    16: { prompt: 'Napisz readWithRetry(plik, próby): czeka chwilę i próbuje ponownie, gdy pliku jeszcze nie ma. Po ostatniej próbie rzuca wyjątek. Plik niech utworzy inny wątek.', hint: 'Zapamiętaj ostatni wyjątek i rzuć go po pętli. Czekaj przez Thread.sleep().', solution: imp(...F, ...X('NoSuchFile')) + `static String readWithRetry(Path file, int attempts) throws IOException, InterruptedException {
    for (int i = 1; ; i++) {
        try {
            return Files.readString(file);
        } catch (NoSuchFileException e) {
            if (i >= attempts) throw e;
            Thread.sleep(50);
        }
    }
}

` + main(`Path dir = Files.createTempDirectory("zad");
Path ready = dir.resolve("gotowe.txt"), temp = dir.resolve("gotowe.tmp");
Thread producer = Thread.startVirtualThread(() -> {
    try {
        Thread.sleep(120);
        Files.writeString(temp, "wynik");
        Files.move(temp, ready); // pojawia się od razu cały
    } catch (Exception e) {
        System.out.println(e);
    }
});
System.out.println(readWithRetry(ready, 100)); // wynik
producer.join();
Files.delete(ready);
try {
    readWithRetry(ready, 2);
} catch (NoSuchFileException e) {
    System.out.println("poddaję się");
}
Files.delete(dir);`, 'IOException, InterruptedException') },
    17: { prompt: 'Napisz odczyt na dwa sposoby: exists() przed odczytem oraz od razu z catch. W pierwszym usuń plik między sprawdzeniem a odczytem i pokaż skutek.', hint: 'Sprawdzenie mówi tylko, jak było przed chwilą. Obsługa wyjątku i tak jest potrzebna.', solution: imp(...F, ...X('NoSuchFile')) + main(`Path file = Files.createTempFile("zad", ".txt");
if (Files.exists(file)) {
    Files.delete(file); // w tej chwili zrobił to inny program
    try {
        System.out.println(Files.readString(file));
    } catch (NoSuchFileException e) {
        System.out.println("przed chwilą był");
    }
}

String text;
try {
    text = Files.readString(file); // jeden krok, bez przerwy pośrodku
} catch (NoSuchFileException e) {
    text = "";
}
System.out.println("długość: " + text.length()); // 0`) },
    18: { prompt: 'Przenieś plik na zajętą nazwę bez utraty żadnego z nich: po wyjątku dodaj numer, np. raport(1).txt.', hint: 'FileAlreadyExistsException w pętli z rosnącym numerem. Nie sprawdzaj exists() wcześniej.', solution: imp(...F, ...X('FileAlreadyExists')) + `static Path moveSafely(Path source, Path target) throws IOException {
    String name = target.getFileName().toString();
    int dot = name.lastIndexOf('.');
    String base = dot < 0 ? name : name.substring(0, dot), ext = dot < 0 ? "" : name.substring(dot);
    Path candidate = target;
    for (int i = 1; ; i++) {
        try {
            return Files.move(source, candidate);
        } catch (FileAlreadyExistsException e) {
            candidate = target.resolveSibling(base + "(" + i + ")" + ext);
        }
    }
}

` + main(`Path dir = Files.createTempDirectory("zad");
Path target = Files.writeString(dir.resolve("raport.txt"), "stary");
Path source = Files.writeString(dir.resolve("nowy.txt"), "nowy");
Path moved = moveSafely(source, target);
System.out.println(moved.getFileName() + ": " + Files.readString(moved)); // raport(1).txt: nowy
System.out.println(Files.readString(target)); // stary
Files.delete(moved);
Files.delete(target);
Files.delete(dir);`) },
    19: { prompt: 'Napisz sprawdzany wyjątek ReportException z wiadomością i przyczyną. Opakuj w niego błąd odczytu i pokaż, że getCause() nadal go zawiera.', hint: 'super(message, cause). Bez przyczyny nikt się nie dowie, że zabrakło pliku.', solution: imp(...F) + `static class ReportException extends Exception {
    ReportException(String message, Throwable cause) {
        super(message, cause);
    }
}

static String loadReport(int month) throws ReportException {
    Path file = Path.of("raport_" + month + ".txt");
    try {
        return Files.readString(file);
    } catch (IOException e) {
        throw new ReportException("Nie wczytano raportu za miesiąc " + month, e);
    }
}

` + main(`try {
    loadReport(13);
} catch (ReportException e) {
    System.out.println(e.getMessage());
    System.out.println("przyczyna: " + e.getCause()); // NoSuchFileException: raport_13.txt
}`, '') },
    20: { prompt: 'Przetwórz pięć plików, z których dwa nie istnieją. Nie przerywaj na błędzie. Na końcu wypisz, ile się udało, i listę problemów.', hint: 'try z catch w pętli. Do listy dodawaj nazwę pliku i rodzaj wyjątku.', solution: imp(...F, 'util.ArrayList', 'util.List') + main(`Path dir = Files.createTempDirectory("zad");
for (int i : new int[]{1, 3, 5}) Files.writeString(dir.resolve(i + ".txt"), "x".repeat(i));
int ok = 0;
List<String> problems = new ArrayList<>();
for (int i = 1; i <= 5; i++) {
    Path file = dir.resolve(i + ".txt");
    try {
        Files.readString(file);
        ok++;
    } catch (IOException e) {
        problems.add(file.getFileName() + ": " + e.getClass().getSimpleName());
    }
}
System.out.println("udało się: " + ok);     // 3
problems.forEach(System.out::println);      // 2.txt i 4.txt: NoSuchFileException
for (int i : new int[]{1, 3, 5}) Files.delete(dir.resolve(i + ".txt"));
Files.delete(dir);`) },
    21: { prompt: 'Napisz copyAll(mapa z → do): brak źródła pomiń z ostrzeżeniem, a zajęty cel zostaw. Każdy inny błąd ma przerwać całość.', hint: 'Złap tylko NoSuchFileException i FileAlreadyExistsException. Resztę przepuść przez throws. Brak katalogu docelowego to też NoSuchFileException, więc sprawdź źródło.', solution: imp(...F, ...X('NoSuchFile', 'FileAlreadyExists'), 'util.LinkedHashMap', 'util.Map') + `static void copyAll(Map<Path, Path> pairs) throws IOException {
    for (var pair : pairs.entrySet()) {
        Path source = pair.getKey();
        try {
            Files.copy(source, pair.getValue());
            System.out.println("OK " + source.getFileName());
        } catch (FileAlreadyExistsException e) {
            System.out.println("zostawiam istniejący " + pair.getValue().getFileName());
        } catch (NoSuchFileException e) {
            if (Files.exists(source)) throw e; // brakuje katalogu docelowego
            System.out.println("pomijam brakujący " + source.getFileName());
        }
    }
}

` + main(`Path dir = Files.createTempDirectory("zad");
Path a = Files.createFile(dir.resolve("a")), b = Files.createFile(dir.resolve("b"));
Map<Path, Path> pairs = new LinkedHashMap<>();
pairs.put(dir.resolve("x"), dir.resolve("x2")); // pomijam brakujący x
pairs.put(b, a);                                // zostawiam istniejący a
pairs.put(a, dir.resolve("a2"));                // OK a
copyAll(pairs);
try {
    copyAll(Map.of(a, dir.resolve("nie_ma/a")));
} catch (NoSuchFileException e) {
    System.out.println("przerwano: brak katalogu");
}
for (Path p : new Path[]{a, b, dir.resolve("a2"), dir}) Files.delete(p);`) },
    22: { prompt: 'Kopia zapasowa ma nadpisywać starą, nawet gdy ta jest tylko do odczytu: po odmowie zdejmij blokadę i spróbuj jeszcze raz, ale tylko raz. Policz udane i pominięte.', hint: 'Wydziel metodę copyOnce(). W catch (AccessDeniedException) wywołaj setWritable(true) i ją powtórz.', solution: imp(...F, ...X('AccessDenied', 'NoSuchFile'), 'nio.file.StandardCopyOption', 'util.List') + `static void copyOnce(Path source, Path target) throws IOException {
    Files.copy(source, target, StandardCopyOption.REPLACE_EXISTING);
}

static boolean backup(Path source, Path target) throws IOException {
    try {
        copyOnce(source, target);
    } catch (NoSuchFileException e) {
        return false;
    } catch (AccessDeniedException e) {
        if (!target.toFile().setWritable(true)) throw e;
        copyOnce(source, target); // drugi błąd poleci dalej
    }
    return true;
}

` + main(`Path dir = Files.createTempDirectory("zad");
Path a = Files.writeString(dir.resolve("a.txt"), "nowa"), copy = Files.writeString(dir.resolve("a.bak"), "stara");
copy.toFile().setWritable(false);
int done = 0, skipped = 0;
for (Path source : List.of(a, dir.resolve("brak.txt"))) {
    if (backup(source, copy)) done++;
    else skipped++;
}
System.out.println("skopiowane: " + done + ", pominięte: " + skipped); // 1, 1
System.out.println(Files.readString(copy)); // nowa
Files.delete(a);
Files.delete(copy);
Files.delete(dir);`) },
    23: { prompt: 'Napisz safeDelete(ścieżka): brak to sukces, a niepusty katalog usuwa razem z zawartością. Nie pozwól usunąć niczego poza podanym katalogiem głównym.', hint: 'W catch (DirectoryNotEmptyException) przejdź po Files.list() i wywołaj metodę dla każdego elementu. Miejsce sprawdź przez normalize() i startsWith().', solution: imp(...F, ...X('DirectoryNotEmpty'), 'util.List', 'util.stream.Stream') + `static void safeDelete(Path root, Path path) throws IOException {
    Path real = path.toAbsolutePath().normalize();
    if (!real.startsWith(root) || real.equals(root)) throw new IllegalArgumentException("poza katalogiem: " + path.getFileName());
    try {
        Files.deleteIfExists(real);
    } catch (DirectoryNotEmptyException e) {
        List<Path> children;
        try (Stream<Path> list = Files.list(real)) {
            children = list.toList();
        }
        for (Path child : children) safeDelete(root, child);
        Files.delete(real);
    }
}

` + main(`Path root = Files.createTempDirectory("zad").toAbsolutePath().normalize();
Files.createDirectories(root.resolve("a/b"));
Files.createFile(root.resolve("a/b/c.txt"));
safeDelete(root, root.resolve("a"));
safeDelete(root, root.resolve("a")); // drugi raz: bez wyjątku
System.out.println(Files.exists(root.resolve("a"))); // false
try {
    safeDelete(root, root.resolve("../inny"));
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
}
Files.delete(root);`) },
    24: { prompt: 'Napisz validate(plik) z trzema własnymi wyjątkami o wspólnym rodzicu FileProblem: brak pliku, to nie plik, plik pusty. Wypisz komunikat przez jeden catch na rodzica.', hint: 'Kolejność: exists(), isRegularFile(), size(). Rodzic pozwala łapać wszystkie naraz albo jeden konkretny.', solution: imp(...F, 'util.List') + `static class FileProblem extends Exception {
    FileProblem(String message) { super(message); }
}

static class Missing extends FileProblem {
    Missing(Path p) { super("nie ma: " + p.getFileName()); }
}

static class NotAFile extends FileProblem {
    NotAFile(Path p) { super("to nie plik: " + p.getFileName()); }
}

static class Empty extends FileProblem {
    Empty(Path p) { super("pusty: " + p.getFileName()); }
}

static void validate(Path file) throws FileProblem, IOException {
    if (!Files.exists(file)) throw new Missing(file);
    if (!Files.isRegularFile(file)) throw new NotAFile(file);
    if (Files.size(file) == 0) throw new Empty(file);
}

` + main(`Path dir = Files.createTempDirectory("zad");
Path empty = Files.createFile(dir.resolve("pusty.txt")), good = Files.writeString(dir.resolve("dobry.txt"), "a");
for (Path path : List.of(dir.resolve("brak.txt"), dir, empty, good)) {
    try {
        validate(path);
        System.out.println("dobry");
    } catch (FileProblem e) {
        System.out.println(e.getMessage());
    }
}
Files.delete(empty);
Files.delete(good);
Files.delete(dir);`) },
    25: { prompt: 'Zapisuj log w pętli. Po drugim wpisie ustaw plik jako tylko do odczytu. Wpisy, których nie da się zapisać, zbierz do listy i dopisz, gdy plik znów będzie dostępny.', hint: 'AccessDeniedException w metodzie log() dodaje wpis do listy oczekujących.', solution: imp(...F, ...X('AccessDenied'), 'nio.file.StandardOpenOption', 'util.ArrayList', 'util.List') + `static final List<String> waiting = new ArrayList<>();

static void log(Path file, String entry) throws IOException {
    waiting.add(entry);
    try {
        Files.write(file, waiting, StandardOpenOption.APPEND);
        waiting.clear();
    } catch (AccessDeniedException e) {
        System.out.println("czeka wpisów: " + waiting.size());
    }
}

` + main(`Path file = Files.createTempFile("zad", ".log");
log(file, "1");
log(file, "2");
file.toFile().setWritable(false);
log(file, "3"); // czeka wpisów: 1
log(file, "4"); // czeka wpisów: 2
file.toFile().setWritable(true);
log(file, "5");
System.out.println(Files.readAllLines(file)); // [1, 2, 3, 4, 5]
Files.delete(file);`) },
    26: { prompt: 'Przetwórz listę ścieżek i policz, ile razy wystąpił każdy rodzaj wyjątku. Wypisz od najczęstszego.', hint: 'Map.merge(nazwa, 1, Integer::sum), potem sortowanie wpisów po wartości malejąco.', solution: imp(...F, 'util.Comparator', 'util.HashMap', 'util.List', 'util.Map') + main(`Path dir = Files.createTempDirectory("zad");
Path bad = Files.write(dir.resolve("zle.txt"), new byte[]{(byte) 0xFF});
Path good = Files.writeString(dir.resolve("ok.txt"), "a");
Map<String, Integer> counts = new HashMap<>();
for (Path path : List.of(dir.resolve("x"), good, bad, dir.resolve("y"), dir.resolve("z"))) {
    try {
        Files.readString(path);
    } catch (IOException e) {
        counts.merge(e.getClass().getSimpleName(), 1, Integer::sum);
    }
}
counts.entrySet().stream()
    .sorted(Map.Entry.<String, Integer>comparingByValue(Comparator.reverseOrder()))
    .forEach(e -> System.out.println(e.getValue() + " " + e.getKey())); // 3 NoSuchFile..., 1 MalformedInput...
Files.delete(bad);
Files.delete(good);
Files.delete(dir);`) },
    27: { prompt: 'Zmierz odczyt 2000 brakujących plików: od razu z catch i z exists() przed odczytem. Oceń, czy różnica ma znaczenie dla programu, który czyta kilka plików.', hint: 'Wynik podziel przez liczbę prób. To mikrosekundy, więc liczą się dopiero przy tysiącach plików.', solution: imp(...F) + main(`Path missing = Path.of("brak_pliku.txt");
int n = 2000, failures = 0;
for (int round = 0; round < 2; round++) { // pierwsza runda to rozgrzewka
    long start = System.nanoTime();
    for (int i = 0; i < n; i++) {
        try {
            Files.readString(missing);
        } catch (IOException e) {
            failures++;
        }
    }
    long withCatch = (System.nanoTime() - start) / n / 1000;
    start = System.nanoTime();
    for (int i = 0; i < n; i++) {
        if (Files.exists(missing)) failures--;
    }
    long withExists = (System.nanoTime() - start) / n / 1000;
    if (round == 1) System.out.println("catch: " + withCatch + " us, exists: " + withExists + " us na plik");
}
System.out.println(failures); // 4000`) },
    28: { prompt: 'Napisz translate(IOException): zwraca niesprawdzany AppException z polskim komunikatem dla braku pliku, braku praw i zajętej nazwy. Oryginał ma zostać przyczyną.', hint: 'switch z typami: case NoSuchFileException n -> ... i default na końcu.', solution: imp('io.IOException', ...X('NoSuchFile', 'AccessDenied', 'FileAlreadyExists'), 'util.List') + `static class AppException extends RuntimeException {
    AppException(String message, Throwable cause) {
        super(message, cause);
    }
}

static AppException translate(IOException e) {
    String message = switch (e) {
        case NoSuchFileException n -> "Nie znaleziono pliku " + n.getFile();
        case AccessDeniedException a -> "Brak dostępu do " + a.getFile();
        case FileAlreadyExistsException f -> "Plik już istnieje: " + f.getFile();
        default -> "Błąd pracy z plikiem";
    };
    return new AppException(message, e);
}

` + main(`for (IOException e : List.of(new NoSuchFileException("a.txt"), new AccessDeniedException("b.txt"),
        new FileAlreadyExistsException("c.txt"), new IOException("dysk pełny"))) {
    AppException translated = translate(e);
    System.out.println(translated.getMessage() + " <- " + translated.getCause().getClass().getSimpleName());
}`, '') },
    29: { prompt: 'Wykonaj na jednym pliku listę operacji: utwórz, utwórz, czytaj, usuń, czytaj. Zapisz dziennik: numer, operacja i „OK” albo nazwa wyjątku. Błąd nie przerywa.', hint: 'enum z operacjami i switch w bloku try w pętli.', solution: imp(...F, 'util.List') + `enum Operation { CREATE, READ, DELETE }

static String perform(Operation operation, Path file) {
    try {
        switch (operation) {
            case CREATE -> Files.createFile(file);
            case READ -> Files.readString(file);
            case DELETE -> Files.delete(file);
        }
        return "OK";
    } catch (IOException e) {
        return e.getClass().getSimpleName();
    }
}

` + main(`Path dir = Files.createTempDirectory("zad");
Path file = dir.resolve("a.txt");
int number = 1;
for (Operation op : List.of(Operation.CREATE, Operation.CREATE, Operation.READ, Operation.DELETE, Operation.READ)) {
    System.out.println(number++ + " " + op + " " + perform(op, file));
}
// OK, FileAlreadyExistsException, OK, OK, NoSuchFileException
Files.delete(dir);`) },
    30: { prompt: 'Napisz FileService: read() zwraca Optional i jest puste tylko przy braku pliku, save() tworzy katalogi i zapisuje bezpiecznie przez plik .tmp. Pozostałe błędy zamieniaj na UncheckedIOException z opisem i przyczyną.', hint: 'Optional.empty() dla każdego błędu ukryłoby np. brak praw. Przy zapisie po błędzie usuń plik .tmp.', solution: imp(...F, ...X('NoSuchFile'), 'io.UncheckedIOException', 'nio.file.StandardCopyOption', 'util.Optional') + `static class FileService {
    Optional<String> read(Path file) {
        try {
            return Optional.of(Files.readString(file));
        } catch (NoSuchFileException e) {
            return Optional.empty();
        } catch (IOException e) {
            throw new UncheckedIOException("Nie odczytano " + file.getFileName(), e);
        }
    }

    void save(Path file, String text) {
        Path temp = file.resolveSibling(file.getFileName() + ".tmp");
        try {
            Files.createDirectories(file.getParent());
            try {
                Files.writeString(temp, text);
                Files.move(temp, file, StandardCopyOption.REPLACE_EXISTING);
            } finally {
                Files.deleteIfExists(temp);
            }
        } catch (IOException e) {
            throw new UncheckedIOException("Nie zapisano " + file.getFileName(), e);
        }
    }
}

` + main(`Path dir = Files.createTempDirectory("zad");
FileService service = new FileService();
Path file = dir.resolve("dane/a.txt");
System.out.println(service.read(file).orElse("brak")); // brak
service.save(file, "treść");
System.out.println(service.read(file).orElse("brak")); // treść
try {
    service.read(dir); // katalog zamiast pliku
} catch (UncheckedIOException e) {
    System.out.println(e.getMessage().startsWith("Nie odczytano") + " " + (e.getCause() != null)); // true true
}
Files.delete(file);
Files.delete(file.getParent());
Files.delete(dir);`) },
  },
  quiz: {
    1: Q('B', 'Jaki typ łączy wszystkie wyjątki plikowe?', ['FileException', 'IOException', 'RuntimeException', 'DiskErrorException'], 'IO to wejście i wyjście. Jeden catch (IOException e) złapie każdy z nich.'),
    2: Q('C', 'Wywołujesz Files.readString() i nie robisz nic z IOException. Co się stanie?', ['Wyjątek zniknie', 'Program się uruchomi z ostrzeżeniem', 'Kod się nie skompiluje', 'Metoda zwróci null'], 'To wyjątek sprawdzany: trzeba go złapać albo dopisać throws.'),
    3: Q('A', 'new FileReader("brak.txt"). Jaki wyjątek?', ['FileNotFoundException', 'NoSuchFileException', 'MissingFileException', 'NullPointerException'], 'FileReader to starsza klasa z java.io i ma własny wyjątek na brak pliku.'),
    4: Q('D', 'Files.readString(Path.of("brak.txt")). Jaki wyjątek?', ['FileNotFoundException', 'MissingFileException', 'FileAlreadyExistsException', 'NoSuchFileException'], 'Wszystkie metody klasy Files używają tego dla brakującego pliku.'),
    5: Q('D', 'Metoda łapie FileNotFoundException, a w środku ma Files.readString(). Czy złapie brak pliku?', ['Tak, to ten sam wyjątek', 'Tak, bo oba mówią o braku pliku', 'Tylko na Windows', 'Nie, poleci NoSuchFileException'], 'Oba to IOException, ale żaden nie jest rodzajem drugiego.'),
    6: Q('A', 'Czym jest FileSystemException?', ['Wspólnym typem wyjątków z Files', 'Błędem dysku twardego', 'Inną nazwą IOException', 'Wyjątkiem tylko z Windows'], 'Sam jest rodzajem IOException. Dodaje m.in. metodę getFile().'),
    7: Q('A', 'Które dwa wyjątki pochodzą z tej samej rodziny?', ['NoSuchFile i AccessDenied', 'FileNotFound i NoSuchFile', 'FileNotFound i AccessDenied', 'EOF i FileAlreadyExists'], 'Oba dziedziczą po FileSystemException. FileNotFoundException i EOFException są z java.io.'),
    8: Q('C', 'Kiedy FileNotFoundException, a kiedy NoSuchFileException?', ['Zależy od systemu', 'Zależy od rozmiaru pliku', 'Zależy od klasy, której używasz', 'Pierwszy przy zapisie, drugi przy odczycie'], 'FileReader i podobne dają pierwszy, a Files drugi.'),
    9: Q('B', 'Scanner(new File("brak")) i Scanner(Path.of("brak")). Czy rzucą to samo?', ['Tak, FileNotFoundException', 'Nie, każdy wyjątek swojej rodziny', 'Tak, NoSuchFileException', 'Żaden nic nie rzuci'], 'Decyduje to, czy podasz File, czy Path. Drugi rzuci NoSuchFileException.'),
    10: Q('A', 'Nie wiesz, której rodziny wyjątek poleci. Co złapać?', ['IOException', 'FileNotFoundException', 'Error', 'FileSystemException'], 'Jest wspólny dla obu. FileSystemException pominąłby starsze klasy.'),
    11: Q('C', 'FileReader na pliku, do którego nie masz praw. Co poleci?', ['AccessDeniedException', 'SecurityException', 'FileNotFoundException', 'Nic, zwróci pusty tekst'], 'Nazwa myli, bo plik istnieje. Powód jest tylko w tekście komunikatu.'),
    12: Q('B', 'Co jest wadą FileNotFoundException?', ['Nie da się go złapać', 'Ten sam typ dla różnych przyczyn', 'Nie ma komunikatu', 'Zatrzymuje program na stałe'], 'Brak pliku i brak praw wymagają innej reakcji, a tu wyglądają tak samo.'),
    13: Q('A', 'Sprawdzasz, czy komunikat zawiera „Odmowa dostępu”. Co jest nie tak?', ['Na innym systemie tekst będzie inny', 'Komunikat jest zawsze null', 'contains() nie działa na wyjątkach', 'Tak jest najlepiej'], 'Tekst pochodzi z systemu, w jego języku. Użyj Files i typu wyjątku.'),
    14: Q('A', 'new FileWriter("raporty/a.txt"), a nie ma katalogu raporty. Co poleci?', ['FileNotFoundException', 'DirectoryNotFoundException', 'Nic, katalog powstanie', 'NoSuchFileException'], 'FileWriter tworzy plik, ale nie katalogi.'),
    15: Q('C', 'Co wypisze:', ['false', 'nie skompiluje się', 'true', 'wyjątek'], 'FileNotFoundException dziedziczy po IOException.', M('', 'Exception e = new FileNotFoundException("a.txt");\nSystem.out.println(e instanceof IOException);')),
    16: Q('B', 'Która metoda nie rzuci wyjątku dla brakującego pliku?', ['Files.size(p)', 'Files.exists(p)', 'Files.delete(p)', 'Files.newInputStream(p)'], 'Zwróci false, bo właśnie od tego jest.'),
    17: Q('B', 'Masz tylko FileNotFoundException i chcesz znać powód. Co jest rozsądne?', ['Zgadywać', 'Przejść na metody z Files', 'Sprawdzić getCause()', 'Złapać go drugi raz'], 'Files rzuci dokładny wyjątek, więc nie trzeba będzie czytać komunikatu.'),
    18: Q('D', 'try (FileReader r = new FileReader("brak")) i brak pliku. Czy trzeba coś zamknąć?', ['Tak, r.close() w catch', 'Tak, w finally', 'Tak, przez System.gc()', 'Nie, nic się nie otworzyło'], 'Konstruktor rzucił wyjątek, więc obiekt w ogóle nie powstał.'),
    19: Q('D', 'e.getFile() na FileNotFoundException. Co się stanie?', ['Zwróci ścieżkę', 'Zwróci null', 'Zwróci obiekt File', 'Kod się nie skompiluje'], 'Ta metoda jest w wyjątkach z java.nio.file. Tu masz tylko getMessage().'),
    20: Q('A', 'Dlaczego dokładny typ wyjątku pomaga programowi?', ['Może inaczej zareagować na każdy', 'Działa szybciej', 'Zajmuje mniej pamięci', 'Nie musi go wtedy obsługiwać'], 'Brakujący plik można utworzyć, ale o brak praw trzeba poprosić użytkownika.'),
    21: Q('B', 'Co wypisze:', ['FileNotFoundException', 'NoSuchFileException', 'IOException', 'null'], 'getSimpleName() podaje prawdziwą klasę wyjątku, a nie typ z catch.', M('', 'try {\n    Files.readString(Path.of("na_pewno_nie_ma.txt"));\n} catch (IOException e) {\n    System.out.println(e.getClass().getSimpleName());\n}')),
    22: Q('C', 'Co wypisze:', ['brak pliku: x.txt', 'NoSuchFileException: x.txt', 'x.txt', 'null'], 'Komunikat to sama ścieżka. Co się stało, mówi tylko nazwa klasy.', M('', 'try {\n    Files.readString(Path.of("x.txt"));\n} catch (IOException e) {\n    System.out.println(e.getMessage());\n}')),
    23: Q('D', 'Kiedy zobaczysz AccessDeniedException?', ['Gdy pliku nie ma', 'Gdy plik jest pusty', 'Gdy nazwa jest zajęta', 'Gdy system odmawia dostępu'], 'Np. plik jest tylko do odczytu albo należy do innego użytkownika.'),
    24: Q('B', 'Na Windows czytasz katalog przez Files.readString() i widzisz AccessDeniedException. Co to znaczy?', ['Potrzebujesz konta administratora', 'Podałeś katalog zamiast pliku', 'Katalog jest pusty', 'Plik jest zaszyfrowany'], 'Windows tak odpowiada na próbę otwarcia katalogu. Sprawdź ścieżkę, zanim zaczniesz zmieniać prawa.'),
    25: Q('B', 'Jak w teście wywołać odmowę zapisu?', ['Usunąć plik', 'plik.toFile().setWritable(false)', 'Zapisać pusty tekst', 'Files.lock(plik)'], 'Po teście przywróć setWritable(true), żeby dało się go usunąć.'),
    26: Q('B', 'Brak pliku ustawień i brak praw do niego. Jak zareagować?', ['Tak samo: użyć domyślnych', 'Pierwszy: domyślne, drugi: komunikat', 'Oba pominąć po cichu', 'Oba: zakończyć program'], 'Ustawienia użytkownika istnieją, więc po cichu użyte domyślne byłyby zagadką.'),
    27: Q('B', 'catch (NoSuchFileException e) jest jedynym blokiem przy Files.readString(). Czemu się nie kompiluje?', ['Takiego wyjątku nie ma', 'Zostaje nieobsłużony IOException', 'Brakuje finally', 'readString() nic nie rzuca'], 'Metoda deklaruje cały IOException. Dodaj drugi catch albo throws IOException.'),
    28: Q('C', 'Która operacja rzuci FileAlreadyExistsException?', ['Files.writeString() na istniejący plik', 'Files.createDirectories() na istniejący katalog', 'Files.createFile() na istniejący plik', 'Files.deleteIfExists()'], 'writeString() po prostu nadpisze, a createDirectories() nic nie zrobi.'),
    29: Q('C', 'Files.list(plik), a to zwykły plik. Co poleci?', ['NoSuchFileException', 'AccessDeniedException', 'NotDirectoryException', 'Nic, pusty strumień'], 'Lista plików ma sens tylko dla katalogu. Dla zwykłego pliku użyj np. Files.lines().'),
    30: Q('C', 'Plik jest otwarty w innym programie, a Files.delete() na Windows rzuca samo FileSystemException. Gdzie jest powód?', ['Nigdzie', 'W getCause()', 'W getReason()', 'W getOtherFile()'], 'Jest tam opis z systemu: plik jest używany przez inny proces.'),
    31: Q('B', 'Łapiesz NoSuchFileException i IOException. W jakiej kolejności?', ['Obojętnie', 'Najpierw NoSuchFileException', 'Najpierw IOException', 'Alfabetycznie'], 'Od konkretnego do ogólnego. Zadziała tylko pierwszy pasujący blok.'),
    32: Q('C', 'catch (IOException e) stoi przed catch (NoSuchFileException e). Co się stanie?', ['Zadziałają oba', 'Zadziała tylko drugi', 'Błąd kompilacji', 'Ostrzeżenie'], 'Drugi blok nigdy by nie zadziałał, a kompilator na to nie pozwala.'),
    33: Q('A', 'Kiedy warto łapać konkretny wyjątek osobno?', ['Gdy robisz wtedy coś innego', 'Zawsze, każdy możliwy', 'Nigdy, wystarczy Exception', 'Gdy plik jest duży'], 'Pięć bloków z tym samym komunikatem niczego nie daje.'),
    34: Q('C', 'Jak złapać dwa typy jednym blokiem?', ['catch (A, B e)', 'catch (A e, B e)', 'catch (A | B e)', 'catch (A && B e)'], 'Kreska znaczy „albo”. Zmienna jest jedna.'),
    35: Q('C', 'catch (NoSuchFileException | IOException e). Co się stanie?', ['Złapie oba', 'Złapie tylko pierwszy', 'Błąd kompilacji', 'Złapie tylko drugi'], 'Pierwszy jest rodzajem drugiego, więc łączenie ich nie ma sensu. Wystarczy IOException.'),
    36: Q('D', 'Co wypisze:', ['A', 'B', 'AB', 'BC'], 'Zadziała pierwszy pasujący catch, a potem finally. Drugi catch jest pominięty.', M('', 'IOException problem = new NoSuchFileException("x");\ntry {\n    throw problem;\n} catch (AccessDeniedException e) {\n    System.out.print("A");\n} catch (IOException e) {\n    System.out.print("B");\n} finally {\n    System.out.print("C");\n}')),
    37: Q('D', 'Czemu catch (Exception e) wokół odczytu pliku to zły pomysł?', ['Nie skompiluje się', 'Nie złapie IOException', 'Jest wolniejszy od IOException', 'Ukryje też błędy w kodzie'], 'Połknie np. NullPointerException, a ty będziesz szukać kłopotu z plikiem.'),
    38: Q('A', 'exists() przed odczytem czy od razu odczyt z catch?', ['Odczyt z catch', 'exists(), bo wtedy catch jest zbędny', 'Zawsze oba', 'exists() dwa razy'], 'Między sprawdzeniem a odczytem plik może zniknąć, więc catch i tak jest potrzebny.'),
    39: Q('B', 'if (!Files.exists(p)) Files.createFile(p); Program czasem rzuca FileAlreadyExistsException. Jak to możliwe?', ['Błąd w Javie', 'Plik utworzył w tym czasie ktoś inny', 'exists() zawsze kłamie', 'Zła nazwa pliku'], 'Sprawdzenie i utworzenie to dwa kroki. Wywołaj createFile() od razu i złap wyjątek.'),
    40: Q('A', 'Metoda nie wie, co zrobić z błędem odczytu. Co powinna zrobić?', ['Przepuścić go przez throws', 'Zwrócić pusty tekst', 'Złapać i nic nie robić', 'Zakończyć cały program'], 'Wyżej jest ktoś, kto może zapytać użytkownika albo użyć innego pliku.'),
    41: Q('C', 'Po co opakować NoSuchFileException w ReportException?', ['Żeby ukryć błąd', 'Żeby był sprawdzany', 'Żeby dodać, co program właśnie robił', 'Żeby przyspieszyć program'], '„Nie wczytano raportu za maj” mówi więcej niż sama ścieżka.'),
    42: Q('C', 'throw new ReportException("błąd"); w bloku catch (IOException e). Co ginie?', ['Nic', 'Program', 'Prawdziwa przyczyna', 'Plik'], 'Podaj e jako drugi argument. Wtedy w logu pojawi się „Caused by”.'),
    43: Q('C', 'Jak w konstruktorze własnego wyjątku zapamiętać przyczynę?', ['this.cause = cause', 'super(cause.getMessage())', 'super(message, cause)', 'cause.throw()'], 'Drugi sposób z listy zachowa tylko tekst, bez stosu wywołań.'),
    44: Q('B', 'Co wypisze:', ['b', 'a', 'null', 'a b'], 'getCause() zwraca wyjątek podany jako przyczyna, a jego wiadomość to „a”.', M('', 'Exception e = new IllegalStateException("b", new IOException("a"));\nSystem.out.println(e.getCause().getMessage());')),
    45: Q('A', 'Klasa pobiera dane z pliku, ale za rok będzie z bazy. Czemu nie rzucać z niej NoSuchFileException?', ['Zmusi to resztę kodu do zmian', 'Nie wolno go rzucać', 'Baza nie rzuca wyjątków', 'Bo jest niesprawdzany'], 'Własny wyjątek, np. DataException, zostanie ten sam bez względu na źródło.'),
    46: Q('D', 'IOException w lambdzie forEach() się nie kompiluje. Czego można użyć?', ['throws przy forEach', 'Error', 'InterruptedException', 'UncheckedIOException'], 'To niesprawdzany odpowiednik. W środku trzyma oryginalny IOException.'),
    47: Q('A', 'Masz trzy własne wyjątki o plikach. Po co im wspólny rodzic?', ['Można złapać wszystkie naraz albo jeden', 'Bez rodzica się nie skompilują', 'Żeby miały ten sam komunikat', 'Żeby były szybsze'], 'Tak samo zbudowana jest rodzina IOException.'),
    48: Q('D', 'read() zwraca Optional.empty() przy każdym błędzie. Co może pójść źle?', ['Nic', 'Program się nie skompiluje', 'Optional zajmie dużo pamięci', 'Brak praw wygląda jak brak pliku'], 'Pusty wynik daj tylko dla braku pliku, a pozostałe błędy przepuść.'),
    49: Q('B', 'Metoda save() zwraca false zamiast wyjątku. O czym łatwo zapomnieć?', ['O zapisaniu pliku', 'O sprawdzeniu wyniku', 'O typie boolean', 'O nazwie metody'], 'Kompilator nie przypomni. Program uzna, że dane są zapisane.'),
    50: Q('D', 'Kiedy zwrócenie Optional zamiast wyjątku ma sens?', ['Gdy dysk jest pełny', 'Gdy plik jest uszkodzony', 'Gdy brakuje praw', 'Gdy brak pliku jest czymś zwykłym'], 'Np. użytkownik nie zapisał jeszcze żadnych notatek.'),
    51: Q('C', 'Wczytujesz 100 plików, trzeci jest zepsuty i program się kończy. Jak to poprawić?', ['Usunąć trzeci plik', 'Dodać finally', 'try z catch w środku pętli', 'try z catch wokół pętli'], 'Catch wokół całej pętli też kończy pracę na trzecim pliku.'),
    52: Q('C', 'Program pominął 5 plików z 100. Co powinien zrobić na końcu?', ['Nic', 'Wypisać „gotowe”', 'Pokazać, które i dlaczego', 'Zacząć od nowa'], 'Inaczej użytkownik uzna, że ma komplet danych.'),
    53: Q('D', 'Liczysz, ile razy wystąpił każdy rodzaj błędu. W czym to trzymać?', ['List<Integer>', 'Set<String>', 'String', 'Map<String, Integer>'], 'Klucz to nazwa klasy wyjątku, a wartość to licznik.'),
    54: Q('A', 'Jak zwiększyć licznik w mapie, także gdy klucza jeszcze nie ma?', ['map.merge(k, 1, Integer::sum)', 'map.get(k)++', 'map.put(k, 1)', 'map.add(k)'], 'Dla nowego klucza wstawi 1, a dla istniejącego doda 1.'),
    55: Q('C', 'Czy łapanie wyjątku jest wolniejsze niż exists()?', ['Nie, jest szybsze', 'Tak, trwa kilka sekund', 'Tak, ale to mikrosekundy', 'Nie da się tego zmierzyć'], 'Zauważysz to dopiero przy tysiącach brakujących plików.'),
    56: Q('D', 'W pętli sprawdzasz 100 000 ścieżek i większości nie ma. Co jest rozsądne?', ['Zrezygnować z catch', 'Łapać Exception', 'Zatrzymać się przy pierwszym braku', 'exists() przed odczytem i catch na wszelki wypadek'], 'exists() oszczędza czas, a catch chroni, gdy plik zniknie w ostatniej chwili.'),
    57: Q('A', 'Files.delete(katalog) rzuca DirectoryNotEmptyException. Co to znaczy?', ['W katalogu coś jeszcze jest', 'Katalog nie istnieje', 'Brakuje praw', 'To nie jest katalog'], 'Java nie usunie zawartości bez pytania. Trzeba zrobić to samemu, od środka.'),
    58: Q('C', 'Sprzątasz po teście: usuwasz pliki, potem katalog, i czasem leci DirectoryNotEmptyException. Co sprawdzić?', ['Nazwę katalogu', 'Wersję Javy', 'Czy program nie utworzył dodatkowego pliku', 'Rozmiar dysku'], 'Np. plik .tmp po przerwanym zapisie. Wypisz zawartość przez Files.list().'),
    59: Q('C', 'copy(a, b) rzuca NoSuchFileException, a plik a istnieje. Co dalej?', ['Skopiować jeszcze raz', 'Dodać REPLACE_EXISTING', 'Sprawdzić, czy jest katalog dla b', 'Zmienić prawa do a'], 'Wyjątek ma wtedy obie ścieżki: getFile() i getOtherFile().'),
    60: Q('C', 'Komunikat dla użytkownika. Który jest najlepszy?', ['java.nio.file.NoSuchFileException: C:\\dane\\a.txt', 'Błąd 17', 'Nie znaleziono pliku a.txt. Sprawdź nazwę.', 'Coś poszło nie tak'], 'Mówi, co się stało i co można zrobić. Pełny wyjątek zapisz w logu.'),
    61: Q('A', 'Co wypisze:', ['true odmowa', 'false odmowa', 'true zapisano', 'false zapisano'], 'setWritable(false) się udało, więc zapis zwykłego użytkownika kończy się odmową. Administrator Linuksa (root) by zapisał.', M('', 'Path p = Files.createTempFile("a", ".txt");\nSystem.out.print(p.toFile().setWritable(false) + " ");\ntry {\n    Files.writeString(p, "x");\n    System.out.println("zapisano");\n} catch (AccessDeniedException e) {\n    System.out.println("odmowa");\n}\np.toFile().setWritable(true);\nFiles.delete(p);')),
    62: Q('D', 'Files.delete() na pliku tylko do odczytu, na Windows. Co się stanie?', ['Usunie go', 'Zapyta użytkownika', 'NoSuchFileException', 'AccessDeniedException'], 'Na Linuksie liczą się prawa do katalogu, więc zwykle by się udało.'),
    63: Q('C', 'katalog.toFile().setWritable(false) na Windows zwraca false. Co to znaczy?', ['Katalog jest już zablokowany', 'Katalog nie istnieje', 'Nic się nie zmieniło', 'Katalog jest pusty'], 'Taka blokada działa tam tylko dla plików. Metody klasy File nie rzucają wyjątku, więc sprawdzaj wynik.'),
    64: Q('B', 'Test z brakiem praw działa u ciebie, a na serwerze testów nie. Co jest prawdopodobne?', ['Inna strefa czasowa', 'Test działa tam jako root', 'Serwer nie ma plików', 'Serwer jest za szybki'], 'Administratora Linuksa takie blokady nie zatrzymują. Częste w kontenerach.'),
    65: Q('D', 'Files.isWritable(p) dało true, a zapis i tak rzuca wyjątek. Czy to możliwe?', ['Nie, nigdy', 'Tylko dla katalogów', 'Tylko w starej Javie', 'Tak, np. dysk jest pełny'], 'Sprawdzenie dotyczy praw, a nie wszystkich możliwych przeszkód.'),
    66: Q('D', 'Test zmienia prawa pliku. Gdzie je przywrócić?', ['Na początku testu', 'W catch', 'Za blokiem try', 'W finally'], 'Wykona się także wtedy, gdy test się nie uda.'),
    67: Q('C', 'Path.of("a?b") na Windows. Co się stanie?', ['Powstanie ścieżka', 'IOException', 'InvalidPathException', 'NoSuchFileException'], 'To wyjątek niesprawdzany i catch (IOException e) go nie złapie. Ważne, gdy nazwę wpisuje użytkownik.'),
    68: Q('D', 'Czego możesz być pewien, gdy na dowolnym systemie czytasz katalog jak plik?', ['Będzie AccessDeniedException', 'Będzie NoSuchFileException', 'Dostaniesz pusty tekst', 'Będzie jakiś IOException'], 'Dokładny typ zależy od systemu. Wcześniej możesz sprawdzić Files.isRegularFile().'),
    69: Q('A', 'Test tworzy pliki i nie sprząta. Jaki może być skutek?', ['Drugi raz da inny wynik', 'Nie skompiluje się', 'Będzie szybszy', 'Java posprząta za niego'], 'Np. createFile() rzuci wyjątek, bo plik został z poprzedniego razu.'),
    70: Q('A', 'Czemu warto testować też brak pliku?', ['Zdarzy się użytkownikowi', 'Testy muszą mieć wyjątek', 'Żeby było więcej testów', 'Żeby zwolnić program'], 'Kod w catch też może mieć błędy, a uruchamia się rzadko.'),
    71: Q('B', 'Jaki typ zwraca getFile() z NoSuchFileException?', ['Path', 'String', 'File', 'Optional<Path>'], 'Gdy potrzebujesz Path, użyj Path.of(e.getFile()).'),
    72: Q('D', 'catch (IOException e) i w środku e.getFile(). Czemu się nie kompiluje?', ['Brakuje rzutowania na File', 'Metoda jest prywatna', 'Trzeba dodać throws', 'IOException nie ma tej metody'], 'Ma ją FileSystemException i jego rodzaje.'),
    73: Q('A', 'Kiedy getOtherFile() nie jest null?', ['Gdy błąd dotyczy dwóch ścieżek', 'Zawsze', 'Gdy plik jest pusty', 'Przy każdym odczycie'], 'Np. przy copy() do brakującego katalogu. Zawsze sprawdź null przed użyciem.'),
    74: Q('A', 'System.out.println("Błąd: " + e.getMessage()) pokazuje „Błąd: dane.txt”. Jak to poprawić w logu?', ['Wypisać całe e', 'Dodać wykrzyknik', 'Użyć getFile()', 'Wypisać dwa razy'], 'toString() dodaje nazwę klasy: NoSuchFileException: dane.txt.'),
    75: Q('A', 'Wyjątek pokazuje tylko „dane.txt”. Jak sprawdzić, gdzie program szukał?', ['Wypisać toAbsolutePath()', 'Wypisać getCause()', 'Poszukać na całym dysku', 'Dodać rozszerzenie'], 'Ścieżka w wyjątku jest taka, jaką podałeś. Względna zależy od miejsca uruchomienia.'),
    76: Q('A', 'Gdzie w wyjątku jest numer linii, w której zawiódł odczyt?', ['W stosie wywołań', 'W getFile()', 'W getReason()', 'Nie ma go nigdzie'], 'Pokaże go printStackTrace(). Szukaj pierwszego wiersza ze swoją klasą.'),
    77: Q('B', 'Dysk się zapełnił w trakcie zapisu. Jaki wyjątek poleci?', ['DiskFullException', 'Zwykły IOException', 'OutOfMemoryError', 'AccessDeniedException'], 'Nie ma osobnego typu. Dlatego na końcu zawsze zostaje catch (IOException e).'),
    78: Q('C', 'Ten sam błąd na dwóch komputerach ma inny tekst. Czemu?', ['Różne dyski', 'Losowe komunikaty', 'Opis pochodzi z systemu, w jego języku', 'Jeden z nich jest zepsuty'], 'Typ wyjątku będzie zwykle ten sam i na nim opieraj program.'),
    79: Q('B', 'Plik ma zły UTF-8 i readString() rzuca MalformedInputException. Czy złapie go catch (FileSystemException e)?', ['Tak', 'Nie, to inny rodzaj IOException', 'Tak, na Windows', 'Nie, to Error'], 'Z plikiem jest wszystko w porządku, zła jest treść. Złapie go IOException.'),
    80: Q('D', 'Metoda obsługuje dowolny wyjątek z Files i chce wypisać ścieżkę. Jaki typ przyjmie?', ['Exception', 'IOException', 'Path', 'FileSystemException'], 'Metoda getFile() działa wtedy dla każdego z nich.'),
    81: Q('D', 'Przy którym błędzie ponowna próba po chwili ma sens?', ['Zła nazwa pliku', 'Plik w złym kodowaniu', 'Katalog zamiast pliku', 'Plik chwilowo zajęty przez inny program'], 'Tylko on może minąć sam. Pozostałe trzeba poprawić.'),
    82: Q('B', 'Pętla ponawia odczyt aż do skutku, a pliku nigdy nie będzie. Czego brakuje?', ['Szybszego dysku', 'Limitu prób', 'Drugiej pętli', 'Pustego catch'], 'Po kilku próbach rzuć ostatni wyjątek dalej.'),
    83: Q('C', 'Sprawdzasz plik: rozmiar, istnienie, czy to plik. Jaka kolejność jest dobra?', ['Rozmiar, istnienie, czy to plik', 'Dowolna', 'Istnienie, czy to plik, rozmiar', 'Rozmiar, czy to plik, istnienie'], 'size() na brakującym pliku rzuci wyjątek, zanim zdążysz powiedzieć, że go nie ma.'),
    84: Q('B', 'Plik istnieje, ale ma 0 bajtów. Czy odczyt rzuci wyjątek?', ['Tak, EOFException', 'Nie, dostaniesz pusty tekst', 'Tak, NoSuchFileException', 'Nie, dostaniesz null'], 'Jeśli pusty plik to błąd, sprawdź to samemu.'),
    85: Q('B', 'catch (IOException e) { return null; } Jaki będzie skutek?', ['Program się zatrzyma', 'NullPointerException w innym miejscu', 'Metoda spróbuje ponownie', 'Wyjątek poleci dalej'], 'Błąd wyjdzie daleko od przyczyny i trudno będzie go powiązać z plikiem.'),
    86: Q('A', 'Zapisujesz wyjątek w logu i jeszcze rzucasz go dalej. Co jest nie tak?', ['Ten sam błąd pojawi się w logu kilka razy', 'Nie skompiluje się', 'Wyjątek zniknie', 'Log się nie zapisze'], 'Zrób jedno z dwojga: obsłuż i zapisz albo rzuć dalej.'),
    87: Q('D', 'e.printStackTrace() pokazuje „Caused by: ...”. Który fragment jest najważniejszy?', ['Pierwszy wiersz', 'Środek', 'Liczba wierszy', 'Ostatnie „Caused by”'], 'Tam jest pierwotna przyczyna. Wyższe wyjątki tylko ją opakowały.'),
    88: Q('C', 'Biblioteka rzuca wyjątki, a okno programu pokazuje komunikaty. Gdzie zamienić jedno na drugie?', ['W bibliotece', 'W każdej metodzie po trochu', 'Blisko użytkownika, w kodzie okna', 'W klasie Files'], 'Biblioteka nie wie, w jakim języku i gdzie pokazać tekst.'),
    89: Q('A', 'Klasa FileService zamienia IOException na UncheckedIOException. Co zyskuje reszta programu?', ['Nie musi wszędzie pisać throws', 'Błędy znikają', 'Zapis jest szybszy', 'Pliki są bezpieczniejsze'], 'Błąd nadal poleci i w którymś miejscu trzeba go złapać.'),
    90: Q('B', 'Zapis nowej wersji zawiódł w połowie, a stary plik już nie istnieje. Jak temu zapobiec?', ['Złapać IOException', 'Pisać do .tmp i podmienić', 'Zapisywać dwa razy', 'Zwiększyć bufor'], 'catch powie o błędzie, ale straconej treści nie przywróci.'),
    91: Q('B', 'Co wypisze:', ['true true', 'true false', 'false true', 'false false'], 'Oba są rodzajem IOException, ale nie siebie nawzajem.', M('', 'IOException e = new NoSuchFileException("a.txt");\nSystem.out.println((e instanceof FileSystemException) + " " + (e instanceof FileNotFoundException));')),
    92: Q('D', 'catch (IOException e) { } w kodzie zapisującym dane. Jaki będzie skutek?', ['Zapis się powtórzy', 'Program się zatrzyma', 'Kompilator zgłosi błąd', 'Dane przepadną bez śladu'], 'Jeśli naprawdę chcesz błąd pominąć, napisz w komentarzu dlaczego.'),
    93: Q('D', 'Co wypisze:', ['0', '3', '1', '2'], 'Drugi plik nie istnieje. Catch jest w pętli, więc trzeci i tak zostanie odczytany.', M('', 'Path a = Files.createTempFile("a", ".txt");\nint ok = 0;\nfor (Path p : List.of(a, Path.of("na_pewno_nie_ma.txt"), a)) {\n    try {\n        Files.readString(p);\n        ok++;\n    } catch (IOException e) {\n        // liczymy tylko udane\n    }\n}\nSystem.out.println(ok);\nFiles.delete(a);')),
    94: Q('D', 'throws IOException w main. Co zobaczy użytkownik, gdy zabraknie pliku?', ['Nic', 'Okno z pytaniem', 'Tylko nazwę pliku', 'Cały stos wywołań'], 'W ćwiczeniu wystarczy. W prawdziwym programie pokaż zrozumiały komunikat.'),
    95: Q('B', 'Złapany wyjątek chcesz rzucić dalej bez zmian. Co napisać?', ['throw new IOException()', 'throw e;', 'return e;', 'throws e;'], 'Zachowa typ i stos wywołań. Nowy wyjątek bez przyczyny by je zgubił.'),
    96: Q('A', 'Zapis się nie udał. Co powinno być w logu?', ['Ścieżka, operacja i cały wyjątek', 'Słowo „błąd”', 'Tylko ścieżka', 'Cała treść pliku'], 'Treść może zawierać dane prywatne, a do znalezienia przyczyny nie jest potrzebna.'),
    97: Q('D', 'Wysyłasz użytkownikowi strony WWW pełny komunikat z serwera. Co ujawniasz?', ['Nic ważnego', 'Hasło do Javy', 'Adres użytkownika', 'Układ katalogów na serwerze'], 'Szczegóły zapisz w logu, a na stronie pokaż ogólny opis.'),
    98: Q('A', 'Kod kompiluje się z catch (FileNotFoundException e) wokół samych metod Files. Kto to wykryje?', ['Dopiero test z brakującym plikiem', 'Kompilator', 'Edytor zawsze', 'Nikt nigdy'], 'Kompilator widzi, że metody mogą rzucić IOException, więc dopuszcza każdy jego rodzaj.'),
    99: Q('B', 'Utrzymujesz stary program z FileReader. Czy trzeba go od razu przepisać?', ['Tak, FileReader usunięto', 'Nie, ale nowe części pisz z Files', 'Tak, inaczej nie zadziała w Javie 21', 'Nie, i nowe też pisz po staremu'], 'Starsze klasy działają. Przy zmianie pamiętaj, że trzeba poprawić też typy w catch.'),
    100: Q('D', 'Przeglądasz kod odczytu pliku. Który fragment jest najlepszy?', ['catch (Exception e) { }', 'catch (IOException e) { return null; }', 'catch (IOException e) { System.exit(1); }', 'catch (NoSuchFileException e) { return domyslne; }'], 'Łapie tylko to, na co ma odpowiedź. Reszta leci do wywołującego.'),
  },
  grafiki: [
    { plik: 'q-drzewo', pytania: [6, 7, 10, 79, 91], svg: ['warstwy', { title: 'Co złapie dany catch?',
      alt: 'NoSuchFileException tylko brak pliku, FileSystemException całą rodzinę Files, IOException wszystkie błędy plikowe, Exception także błędy kodu.',
      rows: [{ name: 'NoSuchFile', desc: 'tylko brak pliku, z klasy Files', tag: 'wąski', tone: 'ok' }, { name: 'FileSystem', desc: 'cała rodzina z klasy Files', tag: 'szerszy', tone: 'net' }, { name: 'IOException', desc: 'także FileNotFound i złe kodowanie', tag: 'wszystkie pliki', tone: 'host' }, { name: 'Exception', desc: 'także błędy w twoim kodzie', tag: 'za szeroki', tone: 'no' }], note: 'Bloki catch ustawiaj w tej kolejności, od góry.' }] },
    { plik: 'q-kiedy', pytania: [23, 28, 29, 57], svg: ['warstwy', { title: 'Operacja i jej wyjątek',
      alt: 'createFile na istniejący FileAlreadyExists, delete pełnego katalogu DirectoryNotEmpty, list na pliku NotDirectory, zapis bez praw AccessDenied.',
      rows: [{ name: 'createFile()', desc: 'plik już istnieje', tag: 'AlreadyExists', tone: 'host' }, { name: 'delete()', desc: 'w katalogu coś jest', tag: 'NotEmpty', tone: 'vio' }, { name: 'list()', desc: 'to zwykły plik', tag: 'NotDirectory', tone: 'net' }, { name: 'writeString()', desc: 'plik tylko do odczytu', tag: 'AccessDenied', tone: 'no' }], note: 'To skróty. Pełne nazwy to np. FileAlreadyExistsException.' }] },
    { plik: 'q-przyczyna', pytania: [41, 42, 43, 44, 87], svg: ['warstwy', { title: 'Wyjątek opakowany w drugi',
      alt: 'Z przyczyną w logu jest opis i NoSuchFileException. Bez przyczyny tylko opis.',
      rows: [{ name: 'ReportException', desc: 'Nie wczytano raportu za maj', tag: 'co robił', tone: 'host' }, { name: 'Caused by', desc: 'NoSuchFileException: maj.txt', tag: 'dlaczego', tone: 'ok' }, { name: 'bez przyczyny', desc: 'tylko pierwszy wiersz', tag: 'zagadka', tone: 'no' }], note: 'new ReportException("Nie wczytano raportu za maj", e)' }] },
    { plik: 'q-wyscig', pytania: [38, 39, 56], svg: ['przeplyw', { title: 'Sprawdzenie to nie gwarancja',
      alt: 'exists zwraca true, inny program usuwa plik, odczyt rzuca wyjątek.',
      steps: [{ code: 'exists()', lines: ['true'], tone: 'ok' }, { code: 'inny program', lines: ['usuwa plik'], tone: 'host' }, { code: 'readString()', lines: ['NoSuchFile-', 'Exception'], tone: 'no' }],
      note: 'Dlatego catch jest potrzebny także po sprawdzeniu.' }] },
    { plik: 'q-reakcja', pytania: [26, 40, 81, 100], svg: ['warstwy', { title: 'Co zrobić z wyjątkiem?',
      alt: 'Brak ustawień: wartość domyślna. Zajęty plik: ponowna próba z limitem. Nie wiem: throws. Pusty catch: źle.',
      rows: [{ name: 'brak ustawień', desc: 'to normalne przy pierwszym starcie', tag: 'domyślne', tone: 'ok' }, { name: 'plik zajęty', desc: 'może zaraz się zwolni', tag: 'kilka prób', tone: 'net' }, { name: 'nie wiem', desc: 'niech zdecyduje ktoś wyżej', tag: 'throws', tone: 'host' }, { name: 'catch { }', desc: 'udaje, że się udało', tag: 'nie rób tak', tone: 'no' }], note: 'Łap tylko to, na co masz odpowiedź.' }] },
    { plik: 'q-petla', pytania: [51, 93], svg: ['warstwy', { title: '100 plików, trzeci jest zepsuty',
      alt: 'catch wokół pętli kończy po dwóch, catch w pętli przetwarza 99.',
      rows: [{ name: 'try wokół pętli', desc: 'pierwszy błąd kończy wszystko', tag: '2 pliki', tone: 'no' }, { name: 'try w pętli', desc: 'pomija jeden i idzie dalej', tag: '99 plików', tone: 'ok' }], note: 'Na końcu pokaż, które pliki pominięto.' }] },
  ],
};
