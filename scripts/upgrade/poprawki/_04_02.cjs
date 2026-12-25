// 04/02 FileReader i FileWriter
const M = (klasy, main) => 'import java.io.*;\nimport java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.${x};\n`).join('') + '\n';
const PLIK = 'File f = File.createTempFile("quiz", ".txt");\nf.deleteOnExit();\n';
const RW = ['io.FileReader', 'io.FileWriter', 'io.IOException'];
const FP = ['nio.file.Files', 'nio.file.Path'];
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Zapiszesz pierwszy plik tekstowy i go odczytasz. Służą do tego `FileWriter` i `FileReader`. Zobaczysz też, jak jednym brakującym słowem skasować komuś cały plik.' },
    { naglowek: 'Czym są FileReader/FileWriter — i czym NIE są', nowyNaglowek: 'Dwie klasy do plików tekstowych', tekst: '`FileWriter` zapisuje znaki do pliku, a `FileReader` je odczytuje. Obie są tylko do tekstu.\n\nZapisany tekst nie trafia do pliku od razu. Najpierw czeka w małej pamięci, zwanej buforem. Do pliku idzie, gdy bufor się zapełni albo gdy zamkniesz `FileWriter`. Dlatego zamykanie jest tak ważne.' },
    { naglowek: 'FileWriter bez bufora jako noszenie wody kubkiem, wiadro po wiadrze', nowyNaglowek: 'Bufor jest jak koszyk w sklepie', tekst: 'Nie idziesz do kasy z każdym jabłkiem osobno. Wkładasz je do koszyka i płacisz raz. Bufor to taki koszyk. Jeśli zostawisz go przy półce i wyjdziesz, czyli nie zamkniesz `FileWriter`, zakupy nie dojdą do domu.' },
    { naglowek: 'Dwa tryby otwarcia pliku do zapisu', nowyNaglowek: 'Od nowa czy na końcu', tekst: 'Drugi argument decyduje, co stanie się z dotychczasową treścią:', kod: `new FileWriter("log.txt")         // plik od nowa, stara treść znika
new FileWriter("log.txt", true)   // dopisuje na końcu`, grafika: { plik: 'tryby', svg: ['warstwy', {
      title: 'W pliku jest „mleko”. Zapisujesz „chleb”',
      alt: 'Bez true zostaje tylko chleb. Z true zostają mleko i chleb. Samo otwarcie bez true zostawia pusty plik.',
      rows: [{ name: 'FileWriter(plik)', desc: 'zaczyna od nowa', tag: 'chleb', tone: 'no' }, { name: 'z true na końcu', desc: 'dopisuje', tag: 'mlekochleb', tone: 'ok' }, { name: 'samo otwarcie', desc: 'bez true i bez żadnego write()', tag: 'pusty plik', tone: 'no' }],
      note: 'Nowy wiersz sam się nie doda. Trzeba dopisać \\n.' }] } },
    { naglowek: 'Zapis i odczyt — najprostszy przypadek', nowyNaglowek: 'Pierwszy zapis i odczyt', tekst: 'Plik trafi do katalogu, w którym działa program. Nawias po `try` zamknie go za ciebie.', kod: `try (FileWriter writer = new FileWriter("dane.txt")) {
    writer.write("mleko\\n");
    writer.write("chleb\\n");
}

try (FileReader reader = new FileReader("dane.txt")) {
    int znak;
    while ((znak = reader.read()) != -1) {
        System.out.print((char) znak);
    }
}` },
    { naglowek: 'Praktyczny przypadek: dopisywanie logu i odczyt buforem znaków', nowyNaglowek: 'Praktyka: dziennik zdarzeń', tekst: 'Program dopisuje jeden wiersz przy każdym uruchomieniu. Potem czyta plik porcjami po 64 znaki.', kod: `try (FileWriter log = new FileWriter("log.txt", true)) {
    log.write("start programu\\n");
}

try (FileReader reader = new FileReader("log.txt")) {
    char[] bufor = new char[64];
    StringBuilder tekst = new StringBuilder();
    int ile;
    while ((ile = reader.read(bufor)) != -1) {
        tekst.append(bufor, 0, ile); // tylko tyle, ile wczytano
    }
    System.out.print(tekst);
}` },
    { naglowek: 'Co dzieje się przy read(char[] bufor)', nowyNaglowek: 'Czytanie porcjami krok po kroku', tekst: '1. `read(bufor)` wpisuje znaki do twojej tablicy.\n2. Zwraca, ile ich wpisał.\n3. Ostatnia porcja bywa krótsza od tablicy.\n4. Dalej w tablicy zostają stare znaki z poprzedniej porcji, więc bierz tylko tyle, ile podał wynik.\n5. `-1` oznacza koniec pliku.', grafika: { plik: 'porcje', svg: ['przeplyw', {
      title: 'Plik „kotek”, tablica na 3 znaki',
      alt: 'Pierwszy odczyt zwraca 3 i w tablicy jest k o t. Drugi zwraca 2, w tablicy jest e k t, gdzie t jest stare. Trzeci zwraca -1.',
      steps: [{ code: 'wynik 3', lines: ['k, o, t', 'wszystko nowe'], tone: 'ok' }, { code: 'wynik 2', lines: ['e, k, t', 't jest stare'], tone: 'host' }, { code: 'wynik -1', lines: ['koniec', 'pliku'], tone: 'no' }],
      note: 'Bez liczby z wyniku wyszłoby „kotekt”.' }] } },
    { naglowek: 'flush() wymusza zapis bufora systemowego na dysk', nowyNaglowek: 'flush(): wyślij to, co czeka', tekst: '`flush()` opróżnia bufor bez zamykania pliku. Przydaje się, gdy program długo działa, a ktoś w tym czasie zagląda do pliku. `close()` robi to samo i jeszcze zamyka plik, więc przed nim `flush()` nie jest potrzebny.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Małe programy, które zapisują listę, wynik albo ustawienia.\n- Dopisywanie wierszy do dziennika zdarzeń.\n- Starszy kod w firmach.\n\nW nowym kodzie częściej zobaczysz `Files.newBufferedReader()` i `Files.writeString()`. Działają na tej samej zasadzie, a poznasz je w tym rozdziale.' },
    { naglowek: 'Pułapka: konstruktor bez append=true nadpisuje cały plik', nowyNaglowek: 'Pułapka: plik znika przy otwarciu', tekst: '`new FileWriter(plik)` czyści plik od razu, jeszcze przed pierwszym `write()`. Nawet jeśli potem poleci wyjątek i nic nie zapiszesz, starej treści już nie ma.' },
    { naglowek: 'Przypadkowe nadpisanie istniejącego pliku', nowyNaglowek: 'Skasowana historia', tekst: 'Miał dojść jeden wiersz, a zniknęły wszystkie poprzednie.', kod: `// w historia.txt jest już 200 wierszy
try (FileWriter writer = new FileWriter("historia.txt")) { // brakuje true
    writer.write("nowy wpis\\n");
}
// w pliku jest teraz tylko: nowy wpis` },
    { naglowek: 'Naprawa: jawny drugi argument append=true', nowyNaglowek: 'Naprawa: true jako drugi argument', tekst: 'Stara treść zostaje, a nowa trafia na koniec.', kod: `try (FileWriter writer = new FileWriter("historia.txt", true)) {
    writer.write("nowy wpis\\n"); // wiersz 201
}` },
    { naglowek: 'Kiedy FileReader/FileWriter, kiedy inne narzędzia', nowyNaglowek: 'Kiedy ich użyć', tekst: '- Mały plik, prosty zapis: `FileWriter` wystarczy.\n- Czytanie wiersz po wierszu: `BufferedReader`, z następnej lekcji.\n- Mały plik w całości: `Files.readString()` i `Files.writeString()`.\n- Zdjęcia i archiwa: `FileInputStream` i `FileOutputStream`.' },
    { naglowek: 'Katalog metod: FileReader i FileWriter', nowyNaglowek: 'Najważniejsze metody', tekst: 'Otwieranie, w nawiasie może być napis albo obiekt `File`:\n- `new FileWriter(plik)`: od nowa,\n- `new FileWriter(plik, true)`: na końcu,\n- `new FileWriter(plik, StandardCharsets.UTF_8)`: z podanym kodowaniem,\n- `new FileReader(plik)` i `new FileReader(plik, StandardCharsets.UTF_8)`.\n\nBez kodowania Java od wersji 18 bierze UTF-8, a starsza to z ustawień systemu.\n\nPisanie: `write(tekst)`, `write(znak)`, `write(tablica)`, `append(tekst)`, `flush()`.\n\nCzytanie: `read()` daje jeden znak, `read(tablica)` porcję, `transferTo(writer)` przelewa resztę.\n\nBrak pliku przy odczycie albo brak katalogu przy zapisie to `FileNotFoundException`.', kod: `try (FileWriter writer = new FileWriter("notatka.txt")) {
    writer.write("wiersz 1\\n");
    writer.write(new char[]{'o', 'k'});
    writer.write('!');
}

try (FileReader reader = new FileReader("notatka.txt")) {
    char[] bufor = new char[6];
    int ile = reader.read(bufor);
    System.out.println(new String(bufor, 0, ile)); // wiersz
}` },
    { naglowek: 'Podsumowanie', tekst: '`FileWriter` bez `true` zaczyna plik od nowa, a z `true` dopisuje. Tekst czeka w buforze, aż zamkniesz plik, więc otwieraj go w `try ( ... )`. Przy czytaniu porcjami bierz z tablicy tylko tyle znaków, ile zwróciło `read()`.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Utwórz plik tymczasowy, zapisz w nim jedno zdanie przez FileWriter i wypisz zawartość. Na końcu usuń plik.', hint: 'Files.createTempFile("zad", ".txt"), a potem Files.readString() i Files.delete().', solution: imp('io.FileWriter', 'io.IOException', ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    try (FileWriter writer = new FileWriter(file.toFile())) {
        writer.write("Mój pierwszy plik.");
    }
    System.out.println(Files.readString(file)); // Mój pierwszy plik.
    Files.delete(file);
}` },
    2: { prompt: 'Zapisz do pliku trzy wiersze: mleko, chleb, masło. Wypisz zawartość i liczbę wierszy.', hint: 'write() nie przechodzi samo do nowego wiersza. Dopisz \\n.', solution: imp('io.FileWriter', 'io.IOException', ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    try (FileWriter writer = new FileWriter(file.toFile())) {
        for (String item : new String[]{"mleko", "chleb", "masło"}) writer.write(item + "\\n");
    }
    System.out.print(Files.readString(file));
    System.out.println(Files.readAllLines(file).size()); // 3
    Files.delete(file);
}` },
    3: { prompt: 'Zapisz do pliku „wersja 1” i zamknij go. Otwórz ten sam plik jeszcze raz bez drugiego argumentu, zapisz „wersja 2” i wypisz zawartość.', hint: 'new FileWriter(plik) zaczyna od pustego pliku.', solution: imp('io.FileWriter', 'io.IOException', ...FP) + `static void save(Path file, String text) throws IOException {
    try (FileWriter writer = new FileWriter(file.toFile())) {
        writer.write(text);
    }
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    save(file, "wersja 1");
    save(file, "wersja 2");
    System.out.println(Files.readString(file)); // wersja 2
    Files.delete(file);
}` },
    4: { prompt: 'W pliku jest wiersz „mleko”. Dopisz „chleb” tak, aby zostały oba, i wypisz zawartość.', hint: 'Podaj true jako drugi argument FileWriter.', solution: imp('io.FileWriter', 'io.IOException', ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    Files.writeString(file, "mleko\\n");
    try (FileWriter writer = new FileWriter(file.toFile(), true)) {
        writer.write("chleb\\n");
    }
    System.out.print(Files.readString(file)); // mleko, chleb
    Files.delete(file);
}` },
    5: { prompt: "Zapisz do pliku znaki 'A', 'B', 'C', a potem write(68). Co znalazło się na końcu?", hint: 'Liczba w write() to numer znaku.', solution: imp('io.FileWriter', 'io.IOException', ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    try (FileWriter writer = new FileWriter(file.toFile())) {
        writer.write('A');
        writer.write('B');
        writer.write('C');
        writer.write(68);
    }
    System.out.println(Files.readString(file)); // ABCD
    Files.delete(file);
}` },
    6: { prompt: 'Zapisz tablicę znaków J, a, v, a jednym wywołaniem. Potem dopisz z niej tylko dwa środkowe znaki.', hint: 'write(tablica, od, ile).', solution: imp('io.FileWriter', 'io.IOException', ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    char[] letters = {'J', 'a', 'v', 'a'};
    try (FileWriter writer = new FileWriter(file.toFile())) {
        writer.write(letters);
        writer.write(' ');
        writer.write(letters, 1, 2);
    }
    System.out.println(Files.readString(file)); // Java av
    Files.delete(file);
}` },
    7: { prompt: 'Zapisz do pliku „Ala ma kota”, odczytaj go przez FileReader znak po znaku i złóż w jeden napis.', hint: 'while ((c = reader.read()) != -1), a do StringBuilder dodawaj (char) c.', solution: imp(...RW, ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    try (FileWriter writer = new FileWriter(file.toFile())) {
        writer.write("Ala ma kota");
    }
    StringBuilder text = new StringBuilder();
    try (FileReader reader = new FileReader(file.toFile())) {
        int c;
        while ((c = reader.read()) != -1) text.append((char) c);
    }
    System.out.println(text); // Ala ma kota
    Files.delete(file);
}` },
    8: { prompt: 'Plik z tekstem „Ala ma kota” czytaj tablicą na 5 znaków. Przy każdej porcji wypisz, ile znaków wczytano. Na końcu wypisz cały tekst.', hint: 'Dodawaj do tekstu tylko tyle znaków, ile zwróciło read(): append(bufor, 0, ile).', solution: imp('io.FileReader', 'io.IOException', ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    Files.writeString(file, "Ala ma kota");
    StringBuilder text = new StringBuilder();
    try (FileReader reader = new FileReader(file.toFile())) {
        char[] buffer = new char[5];
        int count;
        while ((count = reader.read(buffer)) != -1) {
            System.out.println(count); // 5, 5, 1
            text.append(buffer, 0, count);
        }
    }
    System.out.println(text); // Ala ma kota
    Files.delete(file);
}` },
    9: { prompt: 'Zapisz krótki tekst przez FileWriter i sprawdź rozmiar pliku trzy razy: po write(), po flush() i po close().', hint: 'Files.size(plik) podaje liczbę bajtów. Po samym write() tekst jeszcze czeka w buforze.', solution: imp('io.FileWriter', 'io.IOException', ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    try (FileWriter writer = new FileWriter(file.toFile())) {
        writer.write("dane");
        System.out.println("po write: " + Files.size(file)); // 0
        writer.flush();
        System.out.println("po flush: " + Files.size(file)); // 4
        writer.write("!");
    }
    System.out.println("po close: " + Files.size(file)); // 5
    Files.delete(file);
}` },
    10: { prompt: 'Zapisz i odczytaj plik w blokach try ( ... ). W trakcie zapisu rzuć wyjątek i sprawdź, czy to, co zapisano przed nim, jest w pliku.', hint: 'Przy wyjściu z bloku Java wywoła close(), także po wyjątku, a close() opróżni bufor.', solution: imp(...RW, ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    try (FileWriter writer = new FileWriter(file.toFile())) {
        writer.write("przed błędem");
        if (true) throw new IllegalStateException("awaria");
        writer.write("po błędzie");
    } catch (IllegalStateException e) {
        System.out.println(e.getMessage()); // awaria
    }
    try (FileReader reader = new FileReader(file.toFile())) {
        int c;
        while ((c = reader.read()) != -1) System.out.print((char) c); // przed błędem
    }
    Files.delete(file);
}` },
    11: { prompt: 'Skopiuj plik tekstowy znak po znaku do drugiego pliku. Sprawdź, czy treść jest taka sama. Potem zrób to samo jednym wywołaniem.', hint: 'Oba pliki otwórz w jednym nawiasie try. Jedno wywołanie to reader.transferTo(writer).', solution: imp(...RW, ...FP) + `public static void main(String[] args) throws IOException {
    Path source = Files.createTempFile("zad", ".txt");
    Path target = Files.createTempFile("kopia", ".txt");
    Files.writeString(source, "zażółć\\ngęślą\\n");
    try (FileReader reader = new FileReader(source.toFile());
         FileWriter writer = new FileWriter(target.toFile())) {
        int c;
        while ((c = reader.read()) != -1) writer.write(c);
    }
    System.out.println(Files.mismatch(source, target)); // -1, czyli brak różnic

    try (FileReader reader = new FileReader(source.toFile());
         FileWriter writer = new FileWriter(target.toFile())) {
        reader.transferTo(writer);
    }
    System.out.println(Files.mismatch(source, target)); // -1
    Files.delete(source);
    Files.delete(target);
}` },
    12: { prompt: 'Napisz countChars(plik), która liczy znaki w pliku. Porównaj wynik z Files.size() dla tekstu „żółw”.', hint: 'Zwiększaj licznik, dopóki read() nie zwróci -1. Files.size() liczy bajty.', solution: imp('io.FileReader', 'io.IOException', ...FP) + `static long countChars(Path file) throws IOException {
    long count = 0;
    try (FileReader reader = new FileReader(file.toFile())) {
        while (reader.read() != -1) count++;
    }
    return count;
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    Files.writeString(file, "żółw");
    System.out.println(countChars(file)); // 4 znaki
    System.out.println(Files.size(file)); // 7 bajtów
    Files.delete(file);
}` },
    13: { prompt: 'Policz samogłoski w pliku, także wielkie i polskie: ą, ę, ó. Sprawdź na „Ola je żółty ser”.', hint: 'Zamień znak na małą literę i sprawdź, czy "aeiouyąęó" go zawiera.', solution: imp('io.FileReader', 'io.IOException', ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    Files.writeString(file, "Ola je żółty ser");
    int count = 0;
    try (FileReader reader = new FileReader(file.toFile())) {
        int c;
        while ((c = reader.read()) != -1) {
            if ("aeiouyąęó".indexOf(Character.toLowerCase(c)) >= 0) count++;
        }
    }
    System.out.println(count); // 6: O, a, e, ó, y, e
    Files.delete(file);
}` },
    14: { prompt: 'Napisz log(plik, tekst), która dopisuje jeden wiersz. Wywołaj ją 5 razy i wypisz plik.', hint: 'Metoda za każdym razem otwiera plik z true i od razu go zamyka.', solution: imp('io.FileWriter', 'io.IOException', ...FP) + `static void log(Path file, String text) throws IOException {
    try (FileWriter writer = new FileWriter(file.toFile(), true)) {
        writer.write(text + "\\n");
    }
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".log");
    for (int i = 1; i <= 5; i++) log(file, "wpis " + i);
    System.out.print(Files.readString(file)); // 5 wierszy
    Files.delete(file);
}` },
    15: { prompt: 'Przepisz plik do nowego, zamieniając każde „a” na „@”. Oryginał ma zostać bez zmian.', hint: 'Czytaj znak po znaku i od razu zapisuj do drugiego pliku.', solution: imp(...RW, ...FP) + `public static void main(String[] args) throws IOException {
    Path source = Files.createTempFile("zad", ".txt");
    Path target = Files.createTempFile("wynik", ".txt");
    Files.writeString(source, "ala ma kota");
    try (FileReader reader = new FileReader(source.toFile());
         FileWriter writer = new FileWriter(target.toFile())) {
        int c;
        while ((c = reader.read()) != -1) writer.write(c == 'a' ? '@' : c);
    }
    System.out.println(Files.readString(source)); // ala ma kota
    System.out.println(Files.readString(target)); // @l@ m@ kot@
    Files.delete(source);
    Files.delete(target);
}` },
    16: { prompt: 'Zapisz do nowego pliku tekst z pierwszego, ale od końca. Sprawdź na „Ala ma kota”.', hint: 'Wczytaj całość do StringBuilder i użyj reverse().', solution: imp(...RW, ...FP) + `public static void main(String[] args) throws IOException {
    Path source = Files.createTempFile("zad", ".txt");
    Path target = Files.createTempFile("wynik", ".txt");
    Files.writeString(source, "Ala ma kota");
    StringBuilder text = new StringBuilder();
    try (FileReader reader = new FileReader(source.toFile())) {
        int c;
        while ((c = reader.read()) != -1) text.append((char) c);
    }
    try (FileWriter writer = new FileWriter(target.toFile())) {
        writer.write(text.reverse().toString());
    }
    System.out.println(Files.readString(target)); // atok am alA
    Files.delete(source);
    Files.delete(target);
}` },
    17: { prompt: 'Napisz firstDifference(a, b), która zwraca numer pierwszego różnego znaku w dwóch plikach albo -1, gdy są takie same. Sprawdź też, gdy jeden plik jest początkiem drugiego.', hint: 'Czytaj oba naraz w jednej pętli. Koniec krótszego pliku da -1, czyli też różnicę.', solution: imp('io.FileReader', 'io.IOException', ...FP) + `static long firstDifference(Path a, Path b) throws IOException {
    try (FileReader ra = new FileReader(a.toFile());
         FileReader rb = new FileReader(b.toFile())) {
        for (long position = 0; ; position++) {
            int ca = ra.read(), cb = rb.read();
            if (ca != cb) return position;
            if (ca == -1) return -1; // oba skończyły się razem
        }
    }
}

public static void main(String[] args) throws IOException {
    Path a = Files.createTempFile("a", ".txt"), b = Files.createTempFile("b", ".txt");
    Files.writeString(a, "Ala ma kota");
    Files.writeString(b, "Ala ma psa");
    System.out.println(firstDifference(a, b)); // 7
    Files.writeString(b, "Ala ma kota");
    System.out.println(firstDifference(a, b)); // -1
    Files.writeString(b, "Ala");
    System.out.println(firstDifference(a, b)); // 3
    Files.delete(a);
    Files.delete(b);
}` },
    18: { prompt: 'Podziel plik na dwa: pierwsza połowa znaków do jednego, reszta do drugiego. Sprawdź, że po złączeniu wychodzi oryginał.', hint: 'substring(0, środek) i substring(środek).', solution: imp('io.FileWriter', 'io.IOException', ...FP) + `static void save(Path file, String text) throws IOException {
    try (FileWriter writer = new FileWriter(file.toFile())) {
        writer.write(text);
    }
}

public static void main(String[] args) throws IOException {
    Path first = Files.createTempFile("czesc1", ".txt"), second = Files.createTempFile("czesc2", ".txt");
    String text = "To jest tekst do podziału";
    int middle = text.length() / 2;
    save(first, text.substring(0, middle));
    save(second, text.substring(middle));
    System.out.println("[" + Files.readString(first) + "] [" + Files.readString(second) + "]");
    System.out.println(text.equals(Files.readString(first) + Files.readString(second))); // true
    Files.delete(first);
    Files.delete(second);
}` },
    19: { prompt: 'Policz słowa w pliku z tekstem „Ala ma kota, kot ma Alę. Kot śpi.” Wielkość liter i znaki przestankowe nie mają znaczenia. Wypisz alfabetycznie.', hint: 'toLowerCase(), potem split("[^\\\\p{L}]+"), czyli podział na wszystkim, co nie jest literą. Wynik w TreeMap.', solution: imp('io.FileReader', 'io.IOException', 'io.StringWriter', ...FP, 'util.Map', 'util.TreeMap') + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    Files.writeString(file, "Ala ma kota, kot ma Alę. Kot śpi.");
    StringWriter text = new StringWriter();
    try (FileReader reader = new FileReader(file.toFile())) {
        reader.transferTo(text);
    }
    Map<String, Integer> counts = new TreeMap<>();
    for (String word : text.toString().toLowerCase().split("[^\\\\p{L}]+")) counts.merge(word, 1, Integer::sum);
    System.out.println(counts); // {ala=1, alę=1, kot=2, kota=1, ma=2, śpi=1}
    Files.delete(file);
}` },
    20: { prompt: 'Utwórz trzy pliki tymczasowe, zapisz coś w każdym, a potem rzuć wyjątek. Zadbaj, by pliki i tak zniknęły. Sprawdź to.', hint: 'Usuwanie umieść w finally, a ścieżki zbieraj na liście utworzonej przed try.', solution: imp('io.FileWriter', 'io.IOException', ...FP, 'util.ArrayList', 'util.List') + `public static void main(String[] args) throws IOException {
    List<Path> files = new ArrayList<>();
    try {
        for (int i = 1; i <= 3; i++) {
            Path file = Files.createTempFile("zad", ".txt");
            files.add(file);
            try (FileWriter writer = new FileWriter(file.toFile())) {
                writer.write("plik " + i);
            }
        }
        throw new IllegalStateException("awaria");
    } catch (IllegalStateException e) {
        System.out.println(e.getMessage()); // awaria
    } finally {
        for (Path file : files) Files.deleteIfExists(file);
    }
    for (Path file : files) System.out.println(Files.exists(file)); // false, false, false
}` },
    21: { prompt: 'Zapisz osoby Ala 30, Bartek 25 i Celina 40 do pliku w postaci „imię,wiek”, z nagłówkiem w pierwszym wierszu. Wypisz plik.', hint: 'Każda osoba to jeden wiersz: imię, przecinek, wiek i \\n.', solution: imp('io.FileWriter', 'io.IOException', ...FP, 'util.List') + `record Person(String name, int age) { }

public static void main(String[] args) throws IOException {
    List<Person> people = List.of(new Person("Ala", 30), new Person("Bartek", 25), new Person("Celina", 40));
    Path file = Files.createTempFile("osoby", ".csv");
    try (FileWriter writer = new FileWriter(file.toFile())) {
        writer.write("imię,wiek\\n");
        for (Person p : people) writer.write(p.name() + "," + p.age() + "\\n");
    }
    System.out.print(Files.readString(file));
    Files.delete(file);
}` },
    22: { prompt: 'Z pliku z wierszami „Ala,30”, „Bartek,25”, „Celina,40” zrób listę obiektów Person. Wiersze rozpoznaj sam po \\n. Ostatni wiersz nie kończy się na \\n.', hint: 'Przy \\n albo na końcu pliku podziel zebrany wiersz przez split(",").', solution: imp('io.FileReader', 'io.IOException', ...FP, 'util.ArrayList', 'util.List') + `record Person(String name, int age) { }

static List<Person> load(Path file) throws IOException {
    List<Person> people = new ArrayList<>();
    StringBuilder line = new StringBuilder();
    try (FileReader reader = new FileReader(file.toFile())) {
        int c;
        do {
            c = reader.read();
            if (c != -1 && c != '\\n') {
                line.append((char) c);
            } else if (!line.isEmpty()) {
                String[] parts = line.toString().split(",");
                people.add(new Person(parts[0], Integer.parseInt(parts[1].trim())));
                line.setLength(0);
            }
        } while (c != -1);
    }
    return people;
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("osoby", ".csv");
    Files.writeString(file, "Ala,30\\nBartek,25\\nCelina,40");
    for (Person p : load(file)) System.out.println(p.name() + " ma " + p.age());
    Files.delete(file);
}` },
    23: { prompt: 'Napisz backup(plik), która tworzy obok kopię z dopiskiem .bak i zwraca jej ścieżkę. Użyj FileReader i FileWriter.', hint: 'Path.of(plik + ".bak"), a do kopiowania transferTo().', solution: imp(...RW, ...FP) + `static Path backup(Path file) throws IOException {
    Path copy = Path.of(file + ".bak");
    try (FileReader reader = new FileReader(file.toFile());
         FileWriter writer = new FileWriter(copy.toFile())) {
        reader.transferTo(writer);
    }
    return copy;
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("wazne", ".txt");
    Files.writeString(file, "ważne dane");
    Path copy = backup(file);
    System.out.println(copy.toString().endsWith(".txt.bak")); // true
    System.out.println(Files.readString(copy));               // ważne dane
    Files.delete(file);
    Files.delete(copy);
}` },
    24: { prompt: 'W pliku jest „Witaj {{imie}}! Masz {{wiek}} lat.” Podstaw wartości z mapy i zapisz wynik do nowego pliku. Gdy jakieś pole zostanie bez wartości, rzuć wyjątek.', hint: 'replace("{{" + klucz + "}}", wartość) dla każdego wpisu. Potem sprawdź, czy został napis "{{".', solution: imp('io.FileWriter', 'io.IOException', ...FP, 'util.Map') + `static String fill(String template, Map<String, String> values) {
    for (Map.Entry<String, String> entry : values.entrySet()) {
        template = template.replace("{{" + entry.getKey() + "}}", entry.getValue());
    }
    if (template.contains("{{")) throw new IllegalArgumentException("brak wartości: " + template);
    return template;
}

public static void main(String[] args) throws IOException {
    Path template = Files.createTempFile("wzor", ".txt"), result = Files.createTempFile("wynik", ".txt");
    Files.writeString(template, "Witaj {{imie}}! Masz {{wiek}} lat.");
    try (FileWriter writer = new FileWriter(result.toFile())) {
        writer.write(fill(Files.readString(template), Map.of("imie", "Ala", "wiek", "30")));
    }
    System.out.println(Files.readString(result)); // Witaj Ala! Masz 30 lat.
    try {
        fill(Files.readString(template), Map.of("imie", "Ala"));
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage()); // brak wartości: Witaj Ala! Masz {{wiek}} lat.
    }
    Files.delete(template);
    Files.delete(result);
}` },
    25: { prompt: 'Połącz trzy pliki w jeden. Przed treścią każdego dopisz „--- plik N ---”.', hint: 'Plik wynikowy otwórz raz, przed pętlą. Pliki źródłowe otwieraj po kolei w środku.', solution: imp(...RW, ...FP, 'util.ArrayList', 'util.List') + `public static void main(String[] args) throws IOException {
    List<Path> sources = new ArrayList<>();
    for (String text : new String[]{"mleko", "chleb", "masło"}) {
        Path file = Files.createTempFile("zad", ".txt");
        Files.writeString(file, text);
        sources.add(file);
    }
    Path result = Files.createTempFile("wynik", ".txt");
    try (FileWriter writer = new FileWriter(result.toFile())) {
        int number = 1;
        for (Path source : sources) {
            writer.write("--- plik " + number++ + " ---\\n");
            try (FileReader reader = new FileReader(source.toFile())) {
                reader.transferTo(writer);
            }
            writer.write("\\n");
        }
    }
    System.out.print(Files.readString(result));
    for (Path source : sources) Files.delete(source);
    Files.delete(result);
}` },
    26: { prompt: 'W pliku są wiersze: kot, pies, kot, rybka, pies. Zapisz do nowego pliku każdy tylko raz, w kolejności pierwszego pojawienia się.', hint: 'LinkedHashSet odrzuca powtórki i pamięta kolejność.', solution: imp('io.FileWriter', 'io.IOException', ...FP, 'util.LinkedHashSet', 'util.List', 'util.Set') + `public static void main(String[] args) throws IOException {
    Path source = Files.createTempFile("zad", ".txt"), result = Files.createTempFile("wynik", ".txt");
    Files.writeString(source, "kot\\npies\\nkot\\nrybka\\npies\\n");
    Set<String> unique = new LinkedHashSet<>(List.of(Files.readString(source).split("\\n")));
    try (FileWriter writer = new FileWriter(result.toFile())) {
        for (String line : unique) writer.write(line + "\\n");
    }
    System.out.print(Files.readString(result)); // kot, pies, rybka
    Files.delete(source);
    Files.delete(result);
}` },
    27: { prompt: 'Porównaj pliki „kot pies” i „kit pieski” znak po znaku. Zapisz do trzeciego pliku wszystkie różnice: numer i oba znaki. Dłuższy plik też sprawdź do końca, a brak znaku pokaż jako „brak”.', hint: 'Pętla ma trwać, dopóki choć jeden plik ma jeszcze znaki.', solution: imp(...RW, ...FP) + `static String show(int c) {
    return c == -1 ? "brak" : "'" + (char) c + "'";
}

public static void main(String[] args) throws IOException {
    Path a = Files.createTempFile("a", ".txt"), b = Files.createTempFile("b", ".txt");
    Path report = Files.createTempFile("raport", ".txt");
    Files.writeString(a, "kot pies");
    Files.writeString(b, "kit pieski");
    try (FileReader ra = new FileReader(a.toFile());
         FileReader rb = new FileReader(b.toFile());
         FileWriter writer = new FileWriter(report.toFile())) {
        int position = 0;
        int ca = ra.read(), cb = rb.read();
        while (ca != -1 || cb != -1) {
            if (ca != cb) writer.write(position + ": " + show(ca) + " i " + show(cb) + "\\n");
            position++;
            ca = ra.read();
            cb = rb.read();
        }
    }
    System.out.print(Files.readString(report));
    // 1: 'o' i 'i', 8: brak i 'k', 9: brak i 'i'
    Files.delete(a);
    Files.delete(b);
    Files.delete(report);
}` },
    28: { prompt: 'Zaszyfruj plik, przesuwając litery a–z i A–Z o 3 miejsca, a potem odszyfruj. Inne znaki, także polskie, zostaw. Sprawdź, że wrócił oryginał.', hint: 'Math.floorMod(litera - \'a\' + przesunięcie, 26). Zwykłe % dałoby przy cofaniu liczbę ujemną.', solution: imp(...RW, ...FP) + `static int shift(int c, int by) {
    if (c >= 'a' && c <= 'z') return 'a' + Math.floorMod(c - 'a' + by, 26);
    if (c >= 'A' && c <= 'Z') return 'A' + Math.floorMod(c - 'A' + by, 26);
    return c;
}

static void shiftFile(Path source, Path target, int by) throws IOException {
    try (FileReader reader = new FileReader(source.toFile());
         FileWriter writer = new FileWriter(target.toFile())) {
        int c;
        while ((c = reader.read()) != -1) writer.write(shift(c, by));
    }
}

public static void main(String[] args) throws IOException {
    Path plain = Files.createTempFile("tekst", ".txt");
    Path secret = Files.createTempFile("szyfr", ".txt");
    Path back = Files.createTempFile("wynik", ".txt");
    Files.writeString(plain, "Ala ma żabę i xyz");
    shiftFile(plain, secret, 3);
    shiftFile(secret, back, -3);
    System.out.println(Files.readString(secret)); // Dod pd żdeę l abc
    System.out.println(Files.mismatch(plain, back)); // -1, czyli bez różnic
    for (Path file : new Path[]{plain, secret, back}) Files.delete(file);
}` },
    29: { prompt: 'Przepisz plik do nowego, dodając numer przed każdym wierszem. Pusty wiersz też ma dostać numer.', hint: 'Numer dopisz na początku i po każdym \\n, za którym coś jeszcze jest.', solution: imp(...RW, ...FP) + `public static void main(String[] args) throws IOException {
    Path source = Files.createTempFile("zad", ".txt"), result = Files.createTempFile("wynik", ".txt");
    Files.writeString(source, "mleko\\n\\nchleb");
    try (FileReader reader = new FileReader(source.toFile());
         FileWriter writer = new FileWriter(result.toFile())) {
        int number = 1;
        boolean lineStart = true;
        int c;
        while ((c = reader.read()) != -1) {
            if (lineStart) writer.write(number++ + ": ");
            writer.write(c);
            lineStart = c == '\\n';
        }
    }
    System.out.println(Files.readString(result)); // 1: mleko, 2: (pusty), 3: chleb
    Files.delete(source);
    Files.delete(result);
}` },
    30: { prompt: 'Dopisuj wpisy do app.log. Gdy plik przekroczy 100 bajtów, zmień jego nazwę na app.log.1, zastępując poprzedni, i zacznij app.log od nowa. Zrób 20 wpisów i pokaż, co zostało w obu plikach.', hint: 'Files.move(z, do, StandardCopyOption.REPLACE_EXISTING). Nowy app.log utworzy się sam przy następnym wpisie.', solution: imp('io.FileWriter', 'io.IOException', ...FP, 'nio.file.StandardCopyOption') + `static void log(Path file, String text) throws IOException {
    try (FileWriter writer = new FileWriter(file.toFile(), true)) {
        writer.write(text + "\\n");
    }
    if (Files.size(file) > 100) {
        Files.move(file, Path.of(file + ".1"), StandardCopyOption.REPLACE_EXISTING);
    }
}

public static void main(String[] args) throws IOException {
    Path dir = Files.createTempDirectory("logi");
    Path file = dir.resolve("app.log"), old = dir.resolve("app.log.1");
    for (int i = 1; i <= 20; i++) log(file, "wpis numer " + i);
    System.out.println("app.log.1: " + Files.readAllLines(old));
    System.out.println("app.log: " + Files.readAllLines(file));
    // najstarsze wpisy zniknęły, bo trzymamy tylko jeden stary plik
    Files.delete(old);
    Files.delete(file);
    Files.delete(dir);
}` },
  },
  quiz: {
    1: Q('B', 'Co zapiszesz przez FileWriter?', ['Zdjęcie z aparatu', 'Listę zakupów jako tekst', 'Plik .zip', 'Nagranie'], 'Zapisuje znaki. Pozostałe pliki to bajty, których nie wolno zamieniać na litery.'),
    2: Q('C', 'Plik istnieje i ma treść. Co zrobi new FileWriter(plik)?', ['Rzuci wyjątek', 'Dopisze na końcu', 'Zacznie od pustego pliku', 'Zapyta, co zrobić'], 'Stara treść znika bez ostrzeżenia. Do dopisywania podaj true.'),
    3: Q('B', 'Jak dopisywać na końcu pliku?', ['new FileWriter(plik).append()', 'new FileWriter(plik, true)', 'new FileWriter(plik, "append")', 'new FileAppender(plik)'], 'append() też istnieje, ale tylko dodaje tekst do już wyczyszczonego pliku.'),
    4: Q('C', 'Co robi flush()?', ['Czyści plik', 'Zamyka plik', 'Wysyła do pliku tekst, który czeka', 'Przenosi na początek pliku'], 'Plik zostaje otwarty i możesz pisać dalej. Nazwa myli, bo niczego nie kasuje.'),
    5: Q('A', 'Zaraz wywołasz close(). Czy przed nim trzeba flush()?', ['Nie, close() zrobi to samo', 'Tak, inaczej tekst przepadnie', 'Tak, ale tylko w nowym pliku', 'Nie, bo flush() działa po close()'], 'Zamknięcie najpierw opróżnia bufor. Osobny flush() ma sens, gdy plik zostaje otwarty.'),
    6: Q('A', "Co zapisze writer.write('7')?", ['Znak 7', 'Siedem znaków', 'Pusty znak', 'Cyfry 55'], "Apostrofy oznaczają znak. write(7) bez nich zapisałoby niewidoczny znak o numerze 7."),
    7: Q('A', 'Masz tablicę char[] z tekstem. Jak ją zapisać?', ['writer.write(tablica)', 'writer.write(tablica.toString())', 'writer.write("tablica")', 'writer.println(tablica)'], 'toString() dałoby coś w rodzaju [C@1b6d. println() FileWriter nie ma.'),
    8: Q('D', 'Zapisałeś jedno słowo przez write(). Gdzie ono teraz jest?', ['Na pewno w pliku', 'Na ekranie', 'W koszu systemu', 'Zwykle jeszcze w pamięci programu'], 'Czeka w małym buforze. Do pliku trafi po flush(), close() albo gdy bufor się zapełni.'),
    9: Q('C', 'Zapisujesz milion krótkich kawałków tekstu. Co przyspieszy zapis?', ['flush() po każdym', 'Otwieranie pliku za każdym razem', 'Owinięcie w BufferedWriter', 'Krótsza nazwa pliku'], 'Zbiera tekst w większe porcje. Pierwsze dwa pomysły zrobią odwrotnie.'),
    10: Q('A', 'new FileWriter(plik) bez kodowania. Co wybierze Java 21?', ['UTF-8', 'Kodowanie z ustawień Windows', 'ASCII', 'Rzuci wyjątek'], 'Tak jest od wersji 18. W Javie 17 i starszych decydował system, więc lepiej podać kodowanie.'),
    11: Q('D', 'Skąd wiesz, że FileReader doszedł do końca pliku?', ['read() rzuca wyjątek', 'read() zwraca spację', 'read() zwraca 0', 'read() zwraca -1'], 'Żaden znak nie ma numeru -1, więc nie ma pomyłki.'),
    12: Q('A', 'Wypisujesz reader.read() i widzisz 65. Co jest w pliku?', ['Litera A', 'Liczba 65', '65 znaków', 'Pusty wiersz'], 'read() daje numer znaku. Zamień go przez (char).'),
    13: Q('B', 'W pliku jest „kotek”, tablica ma 3 miejsca. Co zwrócą kolejne read(tablica)?', ['3, 3, -1', '3, 2, -1', '5, -1', '3, 2, 0'], 'Druga porcja ma tylko „e” i „k”. Liczba mówi, ile znaków naprawdę doszło.'),
    14: Q('B', 'Czemu nie wolno po każdym read(tablica) brać całej tablicy?', ['Tablica jest pusta', 'Na końcu mogą być stare znaki', 'Tablica jest tylko do odczytu', 'Znaki są od tyłu'], 'Ostatnia porcja jest zwykle krótsza i nie zamazuje reszty tablicy.'),
    15: Q('C', 'Która pętla przeczyta cały plik?', ['while (reader.read() != -1) wypisz(reader.read())', 'while (reader.read() == -1) ...', 'while ((c = reader.read()) != -1) ...', 'for (int c : reader) ...'], 'Pierwsza czyta dwa razy na obrót, więc wypisze co drugi znak.'),
    16: Q('D', 'Czemu czytać porcjami do tablicy, a nie po jednym znaku?', ['Plik się wtedy nie zmieni', 'Tekst będzie posortowany', 'Nie trzeba zamykać pliku', 'Mniej wywołań, więc szybciej'], 'Milion znaków to milion wywołań albo około tysiąca, gdy tablica ma tysiąc miejsc.'),
    17: Q('C', 'new FileReader("brak.txt"), a pliku nie ma. Co się stanie?', ['Powstanie pusty plik', 'read() zwróci -1', 'Poleci FileNotFoundException', 'Zmienna będzie null'], 'Już przy otwieraniu, zanim cokolwiek przeczytasz. Pusty plik utworzyłby FileWriter.'),
    18: Q('B', 'Otwierasz zdjęcie przez FileReader i kopiujesz je przez FileWriter. Co z kopią?', ['Będzie identyczna', 'Będzie zepsuta', 'Będzie czarno-biała', 'Nie powstanie'], 'Część bajtów nie ma swojej litery i przepada. Do zdjęć służą FileInputStream i FileOutputStream.'),
    19: Q('C', 'Chcesz czytać plik całymi wierszami. Czego brakuje w FileReader?', ['Metody close()', 'Obsługi polskich liter', 'Metody readLine()', 'Możliwości otwarcia pliku .txt'], 'Ma ją BufferedReader z następnej lekcji. Nakłada się go na FileReader.'),
    20: Q('D', 'Chcesz czytać i pisać ten sam plik. Czy wystarczy jeden FileWriter?', ['Tak, ma też read()', 'Tak, po flush()', 'Tak, z true w konstruktorze', 'Nie, on tylko pisze'], 'Do czytania otwórz osobny FileReader, najlepiej po zamknięciu zapisu.'),
    21: Q('A', 'W środku zapisu poleciał wyjątek, a plik otwarto w try ( ... ). Co z tym, co już zapisano?', ['Trafi do pliku', 'Przepadnie', 'Zapisze się dwa razy', 'Plik zostanie usunięty'], 'Java i tak wywoła close(), a ono opróżni bufor. Plik będzie jednak niepełny.'),
    22: Q('A', 'Zapisujesz krótki tekst i zapominasz close(). Co zwykle zobaczysz w pliku?', ['Nic', 'Cały tekst', 'Tekst od tyłu', 'Pierwszą literę'], 'Tekst został w buforze i zniknął razem z programem. To częsta przyczyna pustych plików.'),
    23: Q('C', 'Co wypisze:', ['5', '10', '0', 'wyjątek'], 'Tekst czeka jeszcze w buforze. Po close() plik miałby 5 bajtów.', M('', PLIK + 'FileWriter w = new FileWriter(f);\nw.write("kotek");\nSystem.out.println(f.length());\nw.close();')),
    24: Q('C', 'Co wypisze:', ['kotek', 'kot', 'kotekt', 'kotekot'], 'Za drugim razem doszły tylko e i k, a na trzecim miejscu zostało stare t. Trzeba append(b, 0, ile).', M('', PLIK + 'try (FileWriter w = new FileWriter(f)) { w.write("kotek"); }\nStringBuilder s = new StringBuilder();\ntry (FileReader r = new FileReader(f)) {\n    char[] b = new char[3];\n    while (r.read(b) != -1) s.append(b);\n}\nSystem.out.println(s);')),
    25: Q('B', 'Dziennik ma zawsze tylko ostatni wpis. Gdzie jest błąd?', ['Brakuje flush()', 'Metoda otwiera plik bez true', 'Plik jest za mały', 'Wpisy są za krótkie'], 'Każde otwarcie czyści plik, więc zostaje to, co zapisano na końcu.'),
    26: Q('C', 'Kopiujesz plik i potrzebujesz FileReader oraz FileWriter. Jak je otworzyć?', ['Oba przed try i zamknąć na końcu', 'Tylko FileWriter w try', 'Oba w jednym nawiasie try, po średniku', 'Każdy w innej klasie'], 'Zamkną się oba, także gdy kopiowanie się nie uda.'),
    27: Q('C', 'W try ( ... ) z plikiem poleciał wyjątek. Co jest pierwsze: close() czy blok catch?', ['catch', 'Oba naraz', 'close()', 'Zależy od wyjątku'], 'W catch plik jest już zamknięty, więc możesz go np. usunąć albo przeczytać.'),
    28: Q('B', 'Plik z Files.createTempFile(). Kto go usunie?', ['Java, gdy program się skończy', 'Ty, np. przez Files.delete()', 'FileWriter przy close()', 'Zniknie po godzinie'], '„Tymczasowy” mówi tylko, w jakim katalogu leży. Sam nie znika.'),
    29: Q('D', 'new FileWriter("raporty/maj.txt") rzuca wyjątek. Co jest najczęstszą przyczyną?', ['Pliku maj.txt jeszcze nie ma', 'Nazwa jest za krótka', 'Brakuje true', 'Nie ma katalogu raporty'], 'Brakujący plik FileWriter utworzy, ale katalogu już nie. Pomoże Files.createDirectories().'),
    30: Q('A', 'Czemu ćwiczyć na plikach tymczasowych?', ['Nie zaśmiecasz projektu', 'Są szybsze', 'Nie trzeba ich zamykać', 'Mają lepsze kodowanie'], 'Dostają też nazwę, której jeszcze nie ma, więc niczego nie nadpiszesz.'),
    31: Q('A', 'Dwa razy write() na tym samym FileWriter: "mleko" i "chleb". Co jest w pliku?', ['mlekochleb', 'chleb', 'mleko i chleb w dwóch wierszach', 'mleko chleb'], 'Czyści tylko otwarcie pliku, a nie kolejne write(). Nowy wiersz trzeba dopisać samemu.'),
    32: Q('D', 'Co wypisze:', ['XY', 'YX', 'X', 'Y'], 'Drugie otwarcie bez true wyczyściło plik i X zniknęło.', M('', PLIK + 'try (FileWriter w = new FileWriter(f)) { w.write("X"); }\ntry (FileWriter w = new FileWriter(f)) { w.write("Y"); }\nScanner s = new Scanner(f);\nSystem.out.println(s.next());\ns.close();')),
    33: Q('B', 'Co wypisze:', ['Y', 'XY', 'X Y', 'YX'], 'Dzięki true drugi zapis trafił na koniec. Spacji nikt nie dodał.', M('', PLIK + 'try (FileWriter w = new FileWriter(f)) { w.write("X"); }\ntry (FileWriter w = new FileWriter(f, true)) { w.write("Y"); }\nScanner s = new Scanner(f);\nSystem.out.println(s.next());\ns.close();')),
    34: Q('C', 'Czytasz pusty plik w pętli while do -1. Ile razy wykona się jej środek?', ['Jeden raz', 'Bez końca', 'Ani razu', 'Poleci wyjątek'], 'Pierwsze read() od razu zwraca -1. Pusty plik to nie błąd.'),
    35: Q('D', 'Co wypisze:', ['Witaj', 'taj', 'W', 'Wit'], 'Tablica ma 3 miejsca, więc jedno read() weźmie trzy pierwsze znaki.', M('', PLIK + 'try (FileWriter w = new FileWriter(f)) { w.write("Witaj"); }\ntry (FileReader r = new FileReader(f)) {\n    char[] b = new char[3];\n    int ile = r.read(b);\n    System.out.println(new String(b, 0, ile));\n}')),
    36: Q('B', 'Chcesz zapisać liczbę 42 jako tekst. Który zapis jest dobry?', ['writer.write(42)', 'writer.write(String.valueOf(42))', "writer.write('42')", 'writer.write((char) 42)'], 'write(42) zapisałoby znak o numerze 42, czyli gwiazdkę.'),
    37: Q('B', 'new FileWriter("nowy.txt"), a takiego pliku nie ma. Co się stanie?', ['Poleci wyjątek', 'Plik powstanie', 'Program poczeka na plik', 'Zapis pójdzie na ekran'], 'Musi istnieć tylko katalog. FileReader w tej sytuacji rzuciłby wyjątek.'),
    38: Q('D', 'Program przy pierwszym starcie nie ma jeszcze pliku z ustawieniami. Co zrobić przed new FileReader?', ['Nic, FileReader go utworzy', 'Wywołać flush()', 'Podać true', 'Sprawdzić Files.exists() albo złapać wyjątek'], 'Gdy pliku brak, użyj ustawień domyślnych.'),
    39: Q('C', 'Co wypisze:', ['3', '1', '0', 'wyjątek'], 'Samo otwarcie bez true wyczyściło plik, choć nie było ani jednego write().', M('', PLIK + 'try (FileWriter w = new FileWriter(f)) { w.write("abc"); }\nnew FileWriter(f).close();\nSystem.out.println(f.length());')),
    40: Q('B', 'Wywołujesz write() po close(). Co się stanie?', ['Plik otworzy się sam', 'Poleci IOException', 'Tekst trafi do kolejki', 'Nic, bez żadnego sygnału'], 'Zamkniętego pliku nie da się otworzyć tym samym obiektem. Utwórz nowy, z true.'),
    41: Q('C', 'Z napisu „2026-12-25” chcesz zapisać tylko rok. Jak najprościej?', ['write(tekst, 4)', 'write(tekst[0..4])', 'write(tekst, 0, 4)', 'write(tekst - 6)'], 'Podajesz początek i liczbę znaków. To samo da write(tekst.substring(0, 4)).'),
    42: Q('B', 'Dwa obiekty FileWriter piszą naraz do tego samego pliku. Czego się spodziewać?', ['Java połączy teksty po kolei', 'Teksty mogą się zamazać', 'Drugi poczeka na pierwszy', 'Kod się nie skompiluje'], 'Oba zaczynają od początku pliku. Zapisuj przez jeden obiekt.'),
    43: Q('A', 'Masz Path, a new FileWriter(path) się nie kompiluje. Co zrobić?', ['Podać path.toFile()', 'Podać path.close()', 'Podać (File) path', 'Dodać true'], 'FileWriter jest starszy niż Path i zna tylko File oraz napis.'),
    44: Q('C', 'Co można podać do new FileReader( ... )?', ['Tylko File', 'Treść pliku jako napis', 'Ścieżkę jako napis albo File', 'Liczbę'], 'Napis to nazwa pliku, a nie jego treść. Do czytania z napisu jest StringReader.'),
    45: Q('C', 'Chcesz w teście szybko sprawdzić, co jest w małym pliku. Co jest najkrótsze?', ['Pętla z read()', 'new FileReader(plik).toString()', 'Files.readString(plik)', 'plik.toString()'], 'Druga i czwarta odpowiedź nie dają treści pliku, tylko opis obiektu i ścieżkę.'),
    46: Q('C', 'Co FileWriter zostawia tobie?', ['Tworzenie pliku', 'Zamianę liter na bajty', 'Dodawanie \\n na końcu wiersza', 'Obsługę polskich liter'], 'BufferedWriter ma do tego metodę newLine().'),
    47: Q('D', 'Plik ma 5 GB. Które czytanie jest złe?', ['Porcjami do tablicy', 'BufferedReader wiersz po wierszu', 'Przez transferTo()', 'Files.readString()'], 'Próbuje zmieścić całość w pamięci. Pozostałe trzymają naraz tylko kawałek.'),
    48: Q('D', 'Kiedy potrzebne jest true w FileWriter?', ['Zapis kopii pliku', 'Zapis nowych ustawień w miejsce starych', 'Zapis wyniku obliczeń od nowa', 'Lista logowań, do której dochodzą wiersze'], 'W pozostałych stara treść ma zniknąć, więc czysty plik jest w porządku.'),
    49: Q('B', 'Wywołałeś close() dwa razy. Co się stanie?', ['Plik się skasuje', 'Nic, drugi raz jest pomijany', 'Poleci IOException', 'Plik otworzy się znowu'], 'Dopiero write() po zamknięciu rzuca wyjątek.'),
    50: Q('B', 'Po czym widać w nazwie, że FileReader daje litery, a nie bajty?', ['Po słowie File', 'Po słowie Reader', 'Po dużej literze', 'Nie widać'], 'Klasy bajtów mają w nazwie InputStream lub OutputStream.'),
    51: Q('C', 'Kompilator nie zna FileWriter. Czego brakuje?', ['import java.util.FileWriter', 'import java.nio.FileWriter', 'import java.io.FileWriter', 'Nic, trzeba nowej Javy'], 'Nowsze Files i Path są w java.nio.file.'),
    52: Q('A', 'try (Reader r = ...; Writer w = ...). W jakiej kolejności się zamkną?', ['Najpierw w, potem r', 'Najpierw r, potem w', 'Naraz', 'Losowo'], 'Od ostatniego do pierwszego. Tak samo zdejmujesz buty, a potem skarpetki.'),
    53: Q('B', 'Pliku może nie być, a chcesz go usunąć bez wyjątku. Co wybrać?', ['Files.delete()', 'Files.deleteIfExists()', 'new FileWriter(plik)', 'Files.move()'], 'Zwróci false, gdy nie było czego usuwać. delete() rzuciłby wyjątek.'),
    54: Q('A', 'Test zapisuje do "C:/temp/test.txt". Kiedy się zepsuje?', ['Na innym komputerze lub Linuksie', 'Po każdej zmianie kodu', 'Nigdy', 'Tylko w nocy'], 'Tam może nie być takiego katalogu. Files.createTempFile() działa wszędzie.'),
    55: Q('D', 'Co jest treścią obiektu Path?', ['Tekst z pliku', 'Bajty pliku', 'Otwarty plik', 'Tylko położenie pliku'], 'Plik pod tą ścieżką może nawet nie istnieć.'),
    56: Q('D', 'path.toFile(). Co zmienia się na dysku?', ['Powstaje plik', 'Plik się otwiera', 'Plik się kopiuje', 'Nic'], 'Zmienia się tylko rodzaj obiektu ze ścieżką, żeby przyjął go np. FileWriter.'),
    57: Q('D', 'Kompilator każe coś zrobić z IOException przy write(). Co oznacza dopisanie „throws IOException” do metody?', ['Wyjątek zniknie', 'Zapis będzie powtórzony', 'Plik się zamknie', 'Zajmie się nim ten, kto ją wywołał'], 'Druga droga to try i catch, gdy wiesz, co zrobić z błędem.'),
    58: Q('B', 'Metoda ma działać i z plikiem, i z tekstem w pamięci. Jaki typ parametru wybrać?', ['FileReader', 'Reader', 'File', 'String'], 'FileReader i StringReader to oba Reader. Test nie będzie wtedy potrzebował pliku.'),
    59: Q('D', 'write(65) na FileWriter i na FileOutputStream. Co widać w obu plikach?', ['65 i A', 'A i 65', 'Nic', 'A i A'], 'Pierwszy zapisuje znak, drugi bajt. Dla zwykłych liter wychodzi to samo, dla „ż” już nie.'),
    60: Q('C', 'Duży plik tekstowy, trzeba przejrzeć każdy wiersz. Co wybrać?', ['FileReader i read() po znaku', 'Files.readString()', 'BufferedReader na FileReader', 'FileInputStream i read()'], 'Daje gotowe wiersze i trzyma w pamięci tylko jeden naraz.'),
    61: Q('B', 'char c = reader.read(); się nie kompiluje. Czemu dobrze, że Java tego pilnuje?', ['char jest za wolny', 'W char nie zmieści się -1', 'char nie zna spacji', 'read() zwraca napis'], 'Po wymuszonym rzutowaniu -1 stałoby się zwykłym znakiem i pętla nigdy by się nie skończyła.'),
    62: Q('D', 'Liczysz samogłoski przez "aeiouy".indexOf(c), a „Ala” daje 1. Czemu?', ['indexOf() liczy od 1', 'Plik jest za krótki', 'l też jest samogłoską', 'Wielkiego A nie ma w napisie'], 'Zamień znak przez Character.toLowerCase() albo dopisz wielkie litery.'),
    63: Q('A', 'Szyfr cofa literę „a” o 3. Czemu Math.floorMod(-3, 26), a nie -3 % 26?', ['% daje -3, a floorMod 23', '% jest wolniejszy', '% działa tylko dla int', 'To to samo'], 'Miejsce 23 to „x”. Z -3 wyszedłby znak spoza alfabetu.'),
    64: Q('B', 'Po co przenosić pełny app.log do app.log.1?', ['Żeby log był tajny', 'Żeby plik nie rósł bez końca', 'Żeby posortować wpisy', 'Żeby zmienić kodowanie'], 'Bieżący log zostaje mały, a poprzedni jeszcze jest pod ręką.'),
    65: Q('D', 'Porównujesz dwa pliki po 10 GB. Jaki sposób zadziała?', ['Wczytać oba do napisów i equals()', 'Porównać nazwy', 'Porównać tylko rozmiary', 'Czytać oba naraz po kawałku'], 'W pamięci jest wtedy tylko para znaków lub tablic. Równe rozmiary nie oznaczają równej treści.'),
    66: Q('B', 'Usuwasz powtórzone wiersze, ale kolejność ma zostać. Która kolekcja?', ['HashSet', 'LinkedHashSet', 'TreeSet', 'ArrayList'], 'HashSet nie pilnuje kolejności, TreeSet posortuje, a lista zostawi powtórki.'),
    67: Q('C', 'file ma ścieżkę lista.txt. Co da Path.of(file + ".bak")?', ['lista.bak', 'Kopię pliku', 'Ścieżkę lista.txt.bak', 'Wyjątek'], 'Powstaje sama ścieżka. Treść trzeba dopiero skopiować.'),
    68: Q('D', 'tekst.replace("{{imie}}", "Ala"), a w pliku dalej jest {{imie}}. Czemu?', ['replace() działa tylko raz', 'Klamry są zabronione', 'Imię jest za krótkie', 'Nie użyto wyniku ani go nie zapisano'], 'Napis się nie zmienia, replace() zwraca nowy. Plik zmieni się dopiero po zapisie.'),
    69: Q('A', 'Łączysz trzy pliki w jeden. Ile razy otworzyć plik wynikowy bez true?', ['Raz, przed pętlą', 'Trzy razy, w pętli', 'Wcale', 'Raz na każdy wiersz'], 'Otwieranie w pętli czyściłoby go za każdym razem i zostałby tylko ostatni plik.'),
    70: Q('D', 'Dzielisz na pół tekst o 7 znakach przez length() / 2. Jak długie będą części?', ['3.5 i 3.5', '4 i 3', '3 i 3', '3 i 4'], 'Dzielenie całkowite daje 3. Druga część bierze resztę, więc nic nie ginie.'),
    71: Q('C', 'Wiele wątków dopisuje wiersze do jednego pliku, każdy własnym FileWriter. Co może się stać?', ['Nic, pliki są bezpieczne', 'Kod się nie skompiluje', 'Wiersze mogą się pomieszać', 'Plik stanie się tylko do odczytu'], 'Niech pisze jeden wątek albo użyj gotowej biblioteki do logów.'),
    72: Q('C', 'write("kolacja", 2, 3). Co trafi do pliku?', ['kol', 'ola', 'lac', 'acja'], 'Od miejsca numer 2, licząc od zera, trzy znaki.'),
    73: Q('A', 'reader.read(tablica, 10, 5). Co to znaczy?', ['Wpisz do 5 znaków od miejsca 10 tablicy', 'Zacznij od 10. znaku pliku', 'Przeczytaj 10 razy po 5', 'Przeczytaj znaki od 5 do 10'], 'Liczby dotyczą tablicy, a nie pliku. Plik jest zawsze czytany od miejsca, gdzie skończono.'),
    74: Q('A', 'Czemu nowe programy częściej używają Files.newBufferedWriter()?', ['Ma większy bufor i przyjmuje Path', 'FileWriter usunięto z Javy', 'Nie trzeba go zamykać', 'Zapisuje też zdjęcia'], 'Zamykać trzeba tak samo. FileWriter nadal działa, tylko jest mniej wygodny.'),
    75: Q('C', 'Czy w try ( ... ) można otworzyć coś, co nie jest plikiem?', ['Nie, tylko pliki', 'Tak, dowolny obiekt', 'Tak, jeśli ma AutoCloseable', 'Tylko napis'], 'Na przykład połączenie z bazą danych albo własną klasę z metodą close().'),
    76: Q('D', 'Na Windows Files.delete(plik) rzuca wyjątek, choć plik istnieje. Co sprawdzić?', ['Czy plik ma treść', 'Czy nazwa jest krótka', 'Czy użyto UTF-8', 'Czy twój program go zamknął'], 'Otwarty plik jest zajęty. Linux pozwala go usunąć, więc błąd widać tylko na niektórych komputerach.'),
    77: Q('D', 'Co record Person(String name, int age) daje przy zapisie osób do pliku?', ['Sam zapisuje się do pliku', 'Sortuje osoby', 'Pilnuje, by imiona się nie powtarzały', 'Gotowy konstruktor i metody name(), age()'], 'Wiersz składasz sam: p.name() + "," + p.age() + "\\n".'),
    78: Q('A', 'Wiersz "Kowalski, Jan,30" dzielisz przez split(","). Ile części dostaniesz?', ['3', '2', '1', '4'], 'Przecinek w nazwisku też dzieli, więc wiek trafi na złe miejsce. Do prawdziwych CSV weź bibliotekę.'),
    79: Q('A', 'Files.move(a, b), a plik b już istnieje. Co się stanie?', ['Poleci wyjątek', 'b zostanie zastąpiony', 'Pliki się połączą', 'a dostanie nazwę b2'], 'Java woli nie kasować po cichu. Zgodę dajesz przez StandardCopyOption.REPLACE_EXISTING.'),
    80: Q('D', 'Masz zapisać jeden krótki napis do pliku. Co jest najprostsze?', ['FileWriter, flush() i close()', 'BufferedWriter na FileWriter', 'FileOutputStream i pętla', 'Files.writeString(plik, tekst)'], 'Otwiera, zapisuje i zamyka w jednej linii. FileWriter też zadziała, ale jest dłuższy.'),
    81: Q('B', 'Wywołujesz pięć razy writer.write("wiersz"). Ile wierszy ma plik?', ['Pięć', 'Jeden', 'Dziesięć', 'Zero'], 'Bez \\n wszystko skleja się w jeden długi wiersz.'),
    82: Q('D', 'Jak zapisać do dane/2026/maj.txt, gdy katalogów jeszcze nie ma?', ['Podać true', 'Wywołać write("dane/2026")', 'FileWriter zrobi je sam', 'Najpierw Files.createDirectories()'], 'Utworzy wszystkie brakujące po drodze. Jeśli już są, nic się nie stanie.'),
    83: Q('A', 'Program działa u ciebie, a u kolegi rzuca FileNotFoundException przy zapisie. Co sprawdzić najpierw?', ['Czy ma katalog z tej ścieżki', 'Czy ma tę samą czcionkę', 'Czy plik nie jest za duży', 'Czy ma więcej pamięci'], 'Nazwa wyjątku myli: przy zapisie chodzi zwykle o katalog albo brak uprawnień.'),
    84: Q('A', 'Co close() robi z plikiem na dysku?', ['Dopisuje resztę tekstu i zwalnia plik', 'Usuwa go', 'Czyści go', 'Zmienia mu nazwę'], 'Plik zostaje. Zamyka się tylko połączenie programu z nim.'),
    85: Q('A', 'Nie chcesz nadpisać istniejącego pliku. Co sprawdzisz przed new FileWriter(plik)?', ['Files.exists(plik)', 'writer.flush()', 'plik.close()', 'reader.read()'], 'Jeśli istnieje, zapytaj użytkownika albo wybierz inną nazwę.'),
    86: Q('A', 'Składasz wiersze sam, znak po znaku. O czym łatwo zapomnieć?', ['O ostatnim wierszu bez \\n', 'O pierwszym znaku', 'O spacjach', 'O numerach wierszy'], 'Pętla kończy się, a w StringBuilder zostaje jeszcze tekst. Dodaj go po pętli.'),
    87: Q('A', 'Raport ma pokazać wszystkie różnice między plikami. Co zrobić po znalezieniu pierwszej?', ['Zapisać ją i czytać dalej', 'Przerwać pętlę', 'Otworzyć pliki od nowa', 'Rzucić wyjątek'], 'Przerwanie ma sens tylko wtedy, gdy pytasz, czy pliki są takie same.'),
    88: Q('C', 'Plik z Windows ma wiersze zakończone \\r\\n, a dzielisz tylko na \\n. Co zostanie na końcu wierszy?', ['Spacja', 'Nic', 'Niewidoczny znak \\r', 'Dwa znaki \\n'], 'Przez niego "tak".equals(wiersz) da false. Pomoże trim() albo readLine() z BufferedReader.'),
    89: Q('A', 'Potrzebujesz dwóch plików o znanych nazwach, app.log i app.log.1, tylko na czas testu. Co utworzyć?', ['Katalog przez createTempDirectory()', 'Dwa pliki przez createTempFile()', 'Pliki na pulpicie', 'Jeden plik z true'], 'createTempFile() dokłada do nazwy losowe cyfry. W pustym katalogu nazwy wybierasz sam.'),
    90: Q('B', 'Zwykłe FileReader i BufferedReader. Jak mają się do siebie?', ['Wykluczają się', 'Drugi nakłada się na pierwszy', 'To ta sama klasa', 'Pierwszy jest do zdjęć'], 'FileReader otwiera plik, a BufferedReader dodaje wygodę, np. readLine().'),
    91: Q('C', 'Kod: new FileWriter("wyniki.txt", dopisuj). Kiedy stare wyniki zostaną?', ['Zawsze', 'Nigdy', 'Gdy dopisuj ma wartość true', 'Gdy dopisuj ma wartość false'], 'Drugi argument to zwykła zmienna boolean, więc może o nim zdecydować użytkownik.'),
    92: Q('C', 'Czytasz przez read() po jednym znaku. Czy każde wywołanie sięga do dysku?', ['Tak, za każdym razem', 'Tak, ale tylko na Windows', 'Nie, FileReader pobiera większe porcje', 'Nie, plik jest w całości w pamięci'], 'Bierze naraz do 8 tysięcy bajtów. Czas i tak ucieka na miliony wywołań, więc czytaj porcjami.'),
    93: Q('B', 'Kolega zamyka plik w ostatniej linii metody. Kiedy to zawiedzie?', ['Gdy plik jest mały', 'Gdy wcześniej poleci wyjątek lub będzie return', 'Gdy plik jest nowy', 'Gdy metoda jest krótka'], 'Program nie dojdzie do tej linii. try ( ... ) działa w obu przypadkach.'),
    94: Q('D', 'Którą wielkość tablicy wybrać do read(tablica) przy dużym pliku?', ['1', '2', 'Równą wielkości pliku', 'Kilka tysięcy'], 'Mała to wiele wywołań, a ogromna zajmuje niepotrzebnie pamięć. Często spotkasz 8192.'),
    95: Q('B', 'Chcesz dodać wiersz na początku pliku, a nie na końcu. Czy wystarczy true?', ['Tak', 'Nie, trzeba zapisać plik od nowa', 'Tak, z flush()', 'Nie, to niemożliwe'], 'Wczytaj starą treść, a potem zapisz nowy wiersz i za nim resztę.'),
    96: Q('B', 'Kolega kopiuje dowolne pliki przez FileReader i FileWriter. Co mu powiesz?', ['Dobrze, to najszybsze', 'Weź klasy bajtów, bo zepsujesz zdjęcia', 'Dodaj true', 'Zmień rozszerzenie na .txt'], 'Najprościej Files.copy(z, do). Zmiana rozszerzenia nie zmienia treści pliku.'),
    97: Q('D', 'Program testowy uruchomiono 1000 razy i nie usuwał plików tymczasowych. Co z tego?', ['Zwolnił procesor', 'Zepsuł Javę', 'Nic, znikają same', 'Zostało 1000 plików na dysku'], 'Usuwaj je w finally, żeby zniknęły także po błędzie.'),
    98: Q('B', 'Piszesz długo działający program i chcesz na bieżąco widzieć log. Co zrobić po każdym wpisie?', ['close() i pisać dalej', 'flush()', 'Usunąć plik', 'read()'], 'Po close() nie da się już pisać. flush() zostawia plik otwarty.'),
    99: Q('D', 'new BufferedWriter(new FileWriter("a.txt")). Który obiekt musisz zamknąć?', ['Oba, w dowolnej kolejności', 'Tylko FileWriter', 'Żadnego', 'Wystarczy BufferedWriter'], 'Najpierw odda swój tekst, a potem sam zamknie FileWriter. Odwrotnie tekst mógłby przepaść.'),
    100: Q('A', 'Który zapis dopisze wiersz, nie zgubi danych i zamknie plik?', ['try (var w = new FileWriter(f, true)) { w.write(s + "\\n"); }', 'try (var w = new FileWriter(f)) { w.append(s + "\\n"); }', 'var w = new FileWriter(f, true); w.write(s + "\\n");', 'new FileWriter(f).write(s + "\\n");'], 'Drugi i czwarty czyszczą plik, a trzeci go nie zamyka i tekst może zostać w buforze.'),
  },
  grafiki: [
    { plik: 'q-tryb', pytania: [2, 3, 25, 31, 48, 69, 91], svg: ['warstwy', { title: 'Trzy razy dopisujesz: A, B, C',
      alt: 'Otwieranie za każdym razem bez true zostawia C. Otwieranie z true zostawia ABC. Jedno otwarcie i trzy write też zostawia ABC.',
      rows: [{ name: '3 otwarcia bez true', desc: 'każde czyści plik', tag: 'C', tone: 'no' }, { name: '3 otwarcia z true', desc: 'każde dopisuje', tag: 'ABC', tone: 'ok' }, { name: '1 otwarcie', desc: 'i trzy razy write()', tag: 'ABC', tone: 'net' }], note: 'Plik czyści otwarcie, a nie write().' }] },
    { plik: 'q-bufor', pytania: [4, 5, 8, 22, 23, 84, 98], svg: ['przeplyw', { title: 'Droga słowa „kotek” do pliku',
      alt: 'Po write tekst jest w buforze, a plik ma 0 bajtów. Po flush plik ma 5 bajtów i jest otwarty. Po close plik ma 5 bajtów i jest zamknięty.',
      steps: [{ code: 'write()', lines: ['czeka w buforze', 'plik: 0 bajtów'], tone: 'host' }, { code: 'flush()', lines: ['jest w pliku', '5 bajtów'], tone: 'ok' }, { code: 'close()', lines: ['jest w pliku', 'i zamknięty'], tone: 'net' }],
      note: 'Bez flush() i close() krótki tekst zwykle nigdy nie trafi do pliku.' }] },
    { plik: 'q-porcje', pytania: [13, 14, 24], svg: ['warstwy', { title: 'Plik „kotek”, tablica na 3 znaki',
      alt: 'Po pierwszym read wynik 3, tablica k o t. Po drugim wynik 2, tablica e k t. Po trzecim wynik -1.',
      rows: [{ name: 'read() pierwszy raz', desc: 'w tablicy: k o t', tag: '3', tone: 'ok' }, { name: 'read() drugi raz', desc: 'w tablicy: e k t, bierz tylko dwa', tag: '2', tone: 'host' }, { name: 'read() trzeci raz', desc: 'nic nowego', tag: '-1', tone: 'no' }], note: 'append(tablica, 0, wynik) weźmie tylko nowe znaki.' }] },
    { plik: 'q-brak', pytania: [17, 29, 37, 38, 82, 83], svg: ['warstwy', { title: 'Czego może nie być?',
      alt: 'Brak pliku przy odczycie daje wyjątek. Brak pliku przy zapisie tworzy plik. Brak katalogu przy zapisie daje wyjątek.',
      rows: [{ name: 'FileReader', desc: 'nie ma pliku', tag: 'wyjątek', tone: 'no' }, { name: 'FileWriter', desc: 'nie ma pliku', tag: 'utworzy go', tone: 'ok' }, { name: 'FileWriter', desc: 'nie ma katalogu', tag: 'wyjątek', tone: 'no' }], note: 'Katalogi utworzy Files.createDirectories().' }] },
    { plik: 'q-wyjatek', pytania: [21, 26, 27, 93], svg: ['przeplyw', { title: 'Wyjątek w środku try ( ... )',
      alt: 'Zapis pierwszego wiersza, wyjątek, automatyczne close, a na końcu blok catch.',
      steps: [{ code: 'write("A")', lines: ['A czeka', 'w buforze'], tone: 'ok' }, { code: 'wyjątek', lines: ['write("B")', 'już nie ruszy'], tone: 'no' }, { code: 'close()', lines: ['samo, A trafia', 'do pliku'], tone: 'net' }, { code: 'catch', lines: ['plik jest już', 'zamknięty'], tone: 'host' }],
      note: 'Gdyby close() stało w ostatniej linii bloku, program by je ominął.' }] },
    { plik: 'q-liczba', pytania: [6, 12, 36, 59], svg: ['warstwy', { title: 'Co trafi do pliku?',
      alt: 'write(65) zapisuje literę A, write z apostrofami 7 zapisuje cyfrę 7, write napisu 65 zapisuje dwie cyfry.',
      rows: [{ name: 'write(65)', desc: 'numer znaku', tag: 'A', tone: 'host' }, { name: "write('7')", desc: 'jeden znak', tag: '7', tone: 'ok' }, { name: 'write("65")', desc: 'napis, dwa znaki', tag: '65', tone: 'ok' }], note: 'Liczbę zamień na napis: String.valueOf(65).' }] },
    { plik: 'q-czym', pytania: [1, 18, 19, 60, 80, 96], svg: ['warstwy', { title: 'Czym otworzyć plik?',
      alt: 'Krótki tekst: Files.writeString. Dopisanie wiersza: FileWriter z true. Wiersz po wierszu: BufferedReader. Zdjęcie: FileInputStream. Kopia: Files.copy.',
      rows: [{ name: 'krótki tekst', desc: 'cały naraz', tag: 'writeString()', tone: 'ok' }, { name: 'dopisanie wiersza', desc: 'z true na końcu', tag: 'FileWriter', tone: 'ok' }, { name: 'długi tekst', desc: 'wiersz po wierszu', tag: 'BufferedReader', tone: 'net' }, { name: 'zdjęcie', desc: 'bajty, nie litery', tag: 'FileInputStream', tone: 'vio' }, { name: 'kopia pliku', desc: 'dowolnego', tag: 'Files.copy()', tone: 'host' }], note: 'FileReader i FileWriter są tylko do tekstu.' }] },
  ],
};
