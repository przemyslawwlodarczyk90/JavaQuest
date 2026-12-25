// 04/03 BufferedReader i BufferedWriter
const M = (klasy, main) => 'import java.io.*;\nimport java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.${x};\n`).join('') + '\n';
const R = ['io.BufferedReader', 'io.FileReader', 'io.IOException'];
const W = ['io.BufferedWriter', 'io.FileWriter', 'io.IOException'];
const RW = ['io.BufferedReader', 'io.BufferedWriter', 'io.FileReader', 'io.FileWriter', 'io.IOException'];
const FP = ['nio.file.Files', 'nio.file.Path'];
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Składanie wierszy znak po znaku jest męczące. `BufferedReader` robi to za ciebie: `readLine()` oddaje od razu cały wiersz. `BufferedWriter` pomaga przy zapisie. Oba są też szybsze przy dużych plikach.' },
    { naglowek: 'Czym jest buforowanie — i czym NIE jest', nowyNaglowek: 'Nakładka z buforem', tekst: 'Bufor to miejsce w pamięci na większą porcję danych, tutaj 8192 znaki. Program bierze znaki z bufora, a do pliku sięga dopiero, gdy bufor się skończy.\n\n`BufferedReader` sam pliku nie otwiera. Nakładasz go na inny `Reader`, który to robi. Taki pomysł, czyli obiekt owinięty w drugi, który coś dokłada, nazywa się dekoratorem.' },
    { naglowek: 'Bufor jako koszyk zamiast pojedynczych wizyt w sklepie', nowyNaglowek: 'Zakupy na cały tydzień', tekst: 'Po każdą bułkę możesz iść do sklepu osobno. Możesz też przynieść zapas na tydzień i brać z szafki. Bułek zjesz tyle samo, ale chodzenia jest dużo mniej. Bufor to ta szafka.' },
    { naglowek: 'BufferedReader jako dekorator nad FileReader', nowyNaglowek: 'Jeden obiekt w drugim', tekst: 'Czytaj od środka: najpierw otwierasz plik, potem nakładasz bufor.', kod: `new BufferedReader(new FileReader("dane.txt"))

FileReader       otwiera plik i daje znaki
BufferedReader   trzyma zapas znaków i składa z nich wiersze`, grafika: { plik: 'nakladka', svg: ['przeplyw', {
      title: 'Droga tekstu z pliku do programu',
      alt: 'Plik, potem FileReader zamienia bajty na znaki, BufferedReader trzyma 8192 znaki, a readLine oddaje jeden wiersz.',
      steps: [{ code: 'plik', lines: ['bajty', 'na dysku'], tone: 'net' }, { code: 'FileReader', lines: ['zamienia', 'na znaki'], tone: 'net' }, { code: 'BufferedReader', lines: ['trzyma zapas', '8192 znaki'], tone: 'host' }, { code: 'readLine()', lines: ['jeden', 'wiersz'], tone: 'ok' }],
      note: 'Zamykasz tylko BufferedReader. On zamknie FileReader.' }] } },
    { naglowek: 'BufferedReader — readLine()', nowyNaglowek: 'Czytanie wierszami', tekst: '`readLine()` oddaje wiersz bez znaku końca. Gdy wierszy już nie ma, oddaje `null`.', kod: `try (BufferedReader reader = new BufferedReader(new FileReader("dane.txt"))) {
    String wiersz;
    while ((wiersz = reader.readLine()) != null) {
        System.out.println(wiersz);
    }
}` },
    { naglowek: 'Praktyczny przypadek: numerowanie linii i przenośny zapis', nowyNaglowek: 'Praktyka: zapis i numerowanie wierszy', tekst: '`newLine()` przechodzi do nowego wiersza tak, jak robi to dany system: `\\r\\n` na Windows, `\\n` na Linuksie i macOS.', kod: `try (BufferedWriter writer = new BufferedWriter(new FileWriter("zakupy.txt"))) {
    writer.write("mleko");
    writer.newLine();
    writer.write("chleb");
    writer.newLine();
}

try (BufferedReader reader = new BufferedReader(new FileReader("zakupy.txt"))) {
    String wiersz;
    int numer = 1;
    while ((wiersz = reader.readLine()) != null) {
        System.out.println(numer++ + ". " + wiersz); // 1. mleko, 2. chleb
    }
}` },
    { naglowek: 'Co dzieje się przy pierwszym wywołaniu readLine()', nowyNaglowek: 'readLine() krok po kroku', tekst: '1. Bufor jest pusty, więc `BufferedReader` bierze z pliku do 8192 znaków.\n2. Szuka w nich końca wiersza.\n3. Oddaje tekst sprzed końca wiersza i zapamiętuje miejsce.\n4. Następne `readLine()` szuka dalej w tym samym buforze, bez zaglądania do pliku.\n5. Gdy bufor się skończy, bierze następną porcję.', grafika: { plik: 'wiersze', svg: ['warstwy', {
      title: 'Plik: ala, pusty wiersz, kot',
      alt: 'Pierwsze readLine zwraca ala, drugie pusty napis, trzecie kot, czwarte null.',
      rows: [{ name: 'readLine() nr 1', desc: 'zwykły wiersz', tag: '"ala"', tone: 'ok' }, { name: 'readLine() nr 2', desc: 'pusty wiersz też jest wierszem', tag: '""', tone: 'host' }, { name: 'readLine() nr 3', desc: 'zwykły wiersz', tag: '"kot"', tone: 'ok' }, { name: 'readLine() nr 4', desc: 'koniec pliku', tag: 'null', tone: 'no' }],
      note: 'Pętla ma się kończyć na null, a nie na pustym wierszu.' }] } },
    { naglowek: 'Zamykaj tylko zewnętrzny (buforowany) strumień', nowyNaglowek: 'Zamykasz tylko nakładkę', tekst: '`close()` na `BufferedReader` lub `BufferedWriter` zamyka też to, co jest w środku. Przy zapisie najpierw wysyła resztę bufora. Bez `close()` ostatnie wiersze mogą nie trafić do pliku.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Przeglądanie logów w poszukiwaniu błędów.\n- Wczytywanie ustawień i plików `.csv`.\n- Zapisywanie długich raportów.\n- Czytanie odpowiedzi z internetu wiersz po wierszu.' },
    { naglowek: 'Pułapka: mieszanie odczytu przez BufferedReader i opakowany strumień bezpośrednio', nowyNaglowek: 'Pułapka: czytanie dwiema drogami', tekst: '`BufferedReader` bierze na zapas dużo więcej, niż oddał. Jeśli obok czytasz wprost z obiektu w środku, tych znaków już tam nie znajdziesz.' },
    { naglowek: 'Odczyt jednocześnie przez oryginalny i buforowany strumień', nowyNaglowek: 'Dwa obiekty, jeden plik', tekst: 'Plik ma trzy krótkie wiersze. Cały trafił do bufora przy pierwszym `readLine()`.', kod: `FileReader plik = new FileReader("dane.txt");
BufferedReader reader = new BufferedReader(plik);

System.out.println(reader.readLine()); // pierwszy wiersz
System.out.println(plik.read());       // -1, choć zostały dwa wiersze` },
    { naglowek: 'Naprawa: korzystaj wyłącznie z buforowanego strumienia', nowyNaglowek: 'Naprawa: tylko nakładka', tekst: 'Utwórz oba w jednej linii. Wtedy nie masz zmiennej, przez którą można się pomylić.', kod: `try (BufferedReader reader = new BufferedReader(new FileReader("dane.txt"))) {
    System.out.println(reader.readLine());    // pierwszy wiersz
    System.out.println((char) reader.read()); // pierwszy znak drugiego
}` },
    { naglowek: 'Kiedy buforować', nowyNaglowek: 'Kiedy ich użyć', tekst: '- Czytasz wiersz po wierszu: zawsze `BufferedReader`.\n- Zapisujesz wiele małych kawałków: `BufferedWriter`.\n- Mały plik, wszystkie wiersze naraz: `Files.readAllLines()`.\n- Masz `Path`: krócej jest `Files.newBufferedReader(path)`. Od razu używa UTF-8 i zgłasza wyjątek, gdy tekst ma inne kodowanie.' },
    { naglowek: 'Katalog metod: BufferedReader i BufferedWriter', nowyNaglowek: 'Najważniejsze metody', tekst: '`BufferedReader`:\n- `readLine()`: wiersz albo `null`,\n- `lines()`: strumień wierszy do `filter()` i `map()`,\n- `read()`: jeden znak albo `-1`,\n- `mark(ile)` i `reset()`: zapamiętaj miejsce i wróć do niego.\n\n`BufferedWriter`:\n- `write(tekst)`: zapisz tekst,\n- `newLine()`: nowy wiersz,\n- `flush()`: wyślij to, co czeka w buforze.\n\n`close()` mają oba. Rozmiar bufora możesz podać jako drugi argument, ale rzadko jest po co.', kod: `try (BufferedWriter writer = new BufferedWriter(new FileWriter("log.txt"))) {
    for (String s : List.of("OK start", "BŁĄD dysk", "OK koniec")) {
        writer.write(s);
        writer.newLine();
    }
}

try (BufferedReader reader = new BufferedReader(new FileReader("log.txt"))) {
    System.out.println(reader.lines()
        .filter(w -> w.startsWith("BŁĄD"))
        .toList()); // [BŁĄD dysk]
}` },
    { naglowek: 'Podsumowanie', tekst: '`BufferedReader` i `BufferedWriter` nakładasz na inny `Reader` lub `Writer`. `readLine()` oddaje wiersz bez znaku końca, a na końcu pliku `null`. `newLine()` przechodzi do nowego wiersza. Zamykasz tylko nakładkę i tylko przez nią czytasz.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Zapisz do pliku trzy wiersze: mleko, chleb, masło, używając BufferedWriter i newLine(). Odczytaj je przez readLine() i wypisz z numerami.', hint: 'Pętla: while ((line = reader.readLine()) != null).', solution: imp(...RW, ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    try (BufferedWriter writer = new BufferedWriter(new FileWriter(file.toFile()))) {
        for (String item : new String[]{"mleko", "chleb", "masło"}) {
            writer.write(item);
            writer.newLine();
        }
    }
    try (BufferedReader reader = new BufferedReader(new FileReader(file.toFile()))) {
        String line;
        int number = 1;
        while ((line = reader.readLine()) != null) System.out.println(number++ + ". " + line);
    }
    Files.delete(file);
}` },
    2: { prompt: 'Zapisz „a” i nowy wiersz do dwóch plików: raz przez newLine(), raz przez "\\n". Wypisz rozmiary plików. Potem odczytaj oba przez readLine() i porównaj wiersze.', hint: 'Na Windows newLine() daje dwa znaki: \\r\\n. readLine() rozumie oba zapisy.', solution: imp(...RW, ...FP) + `static String firstLine(Path file) throws IOException {
    try (BufferedReader reader = new BufferedReader(new FileReader(file.toFile()))) {
        return reader.readLine();
    }
}

public static void main(String[] args) throws IOException {
    Path a = Files.createTempFile("a", ".txt"), b = Files.createTempFile("b", ".txt");
    try (BufferedWriter wa = new BufferedWriter(new FileWriter(a.toFile()));
         BufferedWriter wb = new BufferedWriter(new FileWriter(b.toFile()))) {
        wa.write("a");
        wa.newLine();
        wb.write("a\\n");
    }
    System.out.println(Files.size(a) + " " + Files.size(b));   // Windows: 3 2, Linux: 2 2
    System.out.println(firstLine(a).equals(firstLine(b)));     // true
    Files.delete(a);
    Files.delete(b);
}` },
    3: { prompt: 'Policz wiersze w pliku z pięcioma wierszami. Zrób to pętlą z readLine(), a potem przez lines().', hint: 'reader.lines().count() zwraca long.', solution: imp(...R, ...FP, 'util.List') + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    Files.write(file, List.of("a", "b", "c", "d", "e"));
    int count = 0;
    try (BufferedReader reader = new BufferedReader(new FileReader(file.toFile()))) {
        while (reader.readLine() != null) count++;
    }
    System.out.println(count); // 5
    try (BufferedReader reader = new BufferedReader(new FileReader(file.toFile()))) {
        System.out.println(reader.lines().count()); // 5
    }
    Files.delete(file);
}` },
    4: { prompt: 'Zapisz 100 wierszy „wiersz 1”, „wiersz 2” i tak dalej. Sprawdź rozmiar pliku przed zamknięciem i po nim oraz liczbę wierszy.', hint: 'Mało tekstu mieści się w buforze, więc przed close() plik jest pusty.', solution: imp(...W, ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    try (BufferedWriter writer = new BufferedWriter(new FileWriter(file.toFile()))) {
        for (int i = 1; i <= 100; i++) {
            writer.write("wiersz " + i);
            writer.newLine();
        }
        System.out.println("przed: " + Files.size(file)); // 0
    }
    System.out.println("po: " + (Files.size(file) > 0));         // true
    System.out.println("wierszy: " + Files.readAllLines(file).size()); // 100
    Files.delete(file);
}` },
    5: { prompt: 'Napisz countLines(Reader), która liczy wiersze z dowolnego źródła. Sprawdź na "", "a", "a\\n" i "a\\n\\n".', hint: 'Do testu podaj new StringReader(tekst). Znak końca po ostatnim wierszu nie tworzy nowego.', solution: imp('io.BufferedReader', 'io.IOException', 'io.Reader', 'io.StringReader') + `static int countLines(Reader source) throws IOException {
    int count = 0;
    try (BufferedReader reader = new BufferedReader(source)) {
        while (reader.readLine() != null) count++;
    }
    return count;
}

public static void main(String[] args) throws IOException {
    for (String text : new String[]{"", "a", "a\\n", "a\\n\\n"}) {
        System.out.println(countLines(new StringReader(text))); // 0, 1, 1, 2
    }
}` },
    6: { prompt: 'Wypisz tylko pierwsze 5 wierszy pliku, który ma ich 10. Nie czytaj szóstego.', hint: 'Najpierw sprawdź licznik, a dopiero potem wywołaj readLine().', solution: imp(...R, ...FP, 'util.stream.IntStream') + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    Files.write(file, IntStream.rangeClosed(1, 10).mapToObj(i -> "wiersz " + i).toList());
    try (BufferedReader reader = new BufferedReader(new FileReader(file.toFile()))) {
        String line;
        for (int i = 0; i < 5 && (line = reader.readLine()) != null; i++) System.out.println(line);
        System.out.println("następny: " + reader.readLine()); // wiersz 6, nic nie przepadło
    }
    Files.delete(file);
}` },
    7: { prompt: 'Wypisz ostatni wiersz pliku, pamiętając tylko jeden wiersz naraz. Co wyjdzie dla pustego pliku?', hint: 'Zmienna last zaczyna od null i zmienia się w każdym obrocie pętli.', solution: imp('io.BufferedReader', 'io.IOException', 'io.Reader', 'io.StringReader') + `static String lastLine(Reader source) throws IOException {
    String last = null, line;
    try (BufferedReader reader = new BufferedReader(source)) {
        while ((line = reader.readLine()) != null) last = line;
    }
    return last;
}

public static void main(String[] args) throws IOException {
    System.out.println(lastLine(new StringReader("a\\nb\\nc\\n"))); // c
    System.out.println(lastLine(new StringReader("")));           // null
}` },
    8: { prompt: 'Policz puste wiersze w tekście „a, pusty, b, trzy spacje, pusty”. Osobno policz takie, które mają same spacje.', hint: 'isEmpty() to zero znaków, isBlank() to także same spacje.', solution: imp('io.BufferedReader', 'io.IOException', 'io.StringReader') + `public static void main(String[] args) throws IOException {
    int empty = 0, onlySpaces = 0;
    try (BufferedReader reader = new BufferedReader(new StringReader("a\\n\\nb\\n   \\n\\n"))) {
        String line;
        while ((line = reader.readLine()) != null) {
            if (line.isEmpty()) empty++;
            else if (line.isBlank()) onlySpaces++;
        }
    }
    System.out.println(empty + " " + onlySpaces); // 2 1
}` },
    9: { prompt: 'Zapisz listę słów do pliku, każde w osobnym wierszu, odczytaj ją i sprawdź przez equals(), czy jest taka sama. Potem dodaj słowo zawierające \\n i sprawdź jeszcze raz.', hint: 'Słowo z \\n w środku zmieni się w dwa wiersze.', solution: imp(...RW, ...FP, 'util.ArrayList', 'util.List') + `static void save(Path file, List<String> words) throws IOException {
    try (BufferedWriter writer = new BufferedWriter(new FileWriter(file.toFile()))) {
        for (String word : words) {
            writer.write(word);
            writer.newLine();
        }
    }
}

static List<String> load(Path file) throws IOException {
    List<String> words = new ArrayList<>();
    try (BufferedReader reader = new BufferedReader(new FileReader(file.toFile()))) {
        String line;
        while ((line = reader.readLine()) != null) words.add(line);
    }
    return words;
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    List<String> words = List.of("żaba", "kot", "");
    save(file, words);
    System.out.println(words.equals(load(file))); // true
    List<String> tricky = List.of("dwa\\nwiersze");
    save(file, tricky);
    System.out.println(load(file)); // [dwa, wiersze]
    Files.delete(file);
}` },
    10: { prompt: 'Zapisz 3 wiersze przez BufferedWriter, ale najpierw bez zamykania i flush(). Sprawdź rozmiar pliku. Potem zrób to samo w bloku try ( ... ).', hint: 'Rozmiar podaje Files.size(). Na końcu zamknij też pierwszy writer.', solution: imp(...W, ...FP) + `static void writeThree(BufferedWriter writer) throws IOException {
    for (int i = 1; i <= 3; i++) {
        writer.write("wiersz " + i);
        writer.newLine();
    }
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    BufferedWriter open = new BufferedWriter(new FileWriter(file.toFile()));
    writeThree(open);
    System.out.println(Files.size(file)); // 0, tekst jest tylko w buforze
    open.close();

    try (BufferedWriter writer = new BufferedWriter(new FileWriter(file.toFile()))) {
        writeThree(writer);
    }
    System.out.println(Files.readAllLines(file).size()); // 3
    Files.delete(file);
}` },
    11: { prompt: 'Przepisz plik do nowego, dodając przed każdym wierszem numer i dwukropek.', hint: 'Otwórz oba pliki w jednym nawiasie try.', solution: imp(...RW, ...FP, 'util.List') + `public static void main(String[] args) throws IOException {
    Path source = Files.createTempFile("zad", ".txt"), result = Files.createTempFile("wynik", ".txt");
    Files.write(source, List.of("mleko", "", "chleb"));
    try (BufferedReader reader = new BufferedReader(new FileReader(source.toFile()));
         BufferedWriter writer = new BufferedWriter(new FileWriter(result.toFile()))) {
        String line;
        int number = 1;
        while ((line = reader.readLine()) != null) {
            writer.write(number++ + ": " + line);
            writer.newLine();
        }
    }
    System.out.print(Files.readString(result)); // 1: mleko, 2: , 3: chleb
    Files.delete(source);
    Files.delete(result);
}` },
    12: { prompt: 'Przepisz do nowego pliku tylko wiersze ze słowem „błąd”, bez względu na wielkość liter. Wypisz, ile ich było i ile pominięto.', hint: 'line.toLowerCase().contains("błąd").', solution: imp(...RW, ...FP, 'util.List') + `public static void main(String[] args) throws IOException {
    Path source = Files.createTempFile("log", ".txt"), result = Files.createTempFile("bledy", ".txt");
    Files.write(source, List.of("start", "Błąd dysku", "zapis", "kolejny BŁĄD sieci"));
    int found = 0, skipped = 0;
    try (BufferedReader reader = new BufferedReader(new FileReader(source.toFile()));
         BufferedWriter writer = new BufferedWriter(new FileWriter(result.toFile()))) {
        String line;
        while ((line = reader.readLine()) != null) {
            if (line.toLowerCase().contains("błąd")) {
                writer.write(line);
                writer.newLine();
                found++;
            } else {
                skipped++;
            }
        }
    }
    System.out.println(found + " " + skipped);       // 2 2
    System.out.println(Files.readAllLines(result));  // [Błąd dysku, kolejny BŁĄD sieci]
    Files.delete(source);
    Files.delete(result);
}` },
    13: { prompt: 'Przepisz plik z „ala ma kota” i „żółta łódź” do nowego, wielkimi literami.', hint: 'toUpperCase() zamienia też polskie litery.', solution: imp(...RW, ...FP, 'util.List') + `public static void main(String[] args) throws IOException {
    Path source = Files.createTempFile("zad", ".txt"), result = Files.createTempFile("wynik", ".txt");
    Files.write(source, List.of("ala ma kota", "żółta łódź"));
    try (BufferedReader reader = new BufferedReader(new FileReader(source.toFile()));
         BufferedWriter writer = new BufferedWriter(new FileWriter(result.toFile()))) {
        String line;
        while ((line = reader.readLine()) != null) {
            writer.write(line.toUpperCase());
            writer.newLine();
        }
    }
    System.out.print(Files.readString(result)); // ALA MA KOTA, ŻÓŁTA ŁÓDŹ
    Files.delete(source);
    Files.delete(result);
}` },
    14: { prompt: 'Dla każdego wiersza policz słowa. Raport zapisz do pliku: „wiersz 1: 3”. Pusty wiersz ma mieć 0 słów, a dodatkowe spacje się nie liczą.', hint: '"".split(...) daje jeden element, więc pusty wiersz sprawdź osobno przez isBlank().', solution: imp(...RW, ...FP, 'util.List') + `static int words(String line) {
    return line.isBlank() ? 0 : line.strip().split("\\\\s+").length;
}

public static void main(String[] args) throws IOException {
    Path source = Files.createTempFile("zad", ".txt"), report = Files.createTempFile("raport", ".txt");
    Files.write(source, List.of("ala ma kota", "", "  dwa   słowa "));
    try (BufferedReader reader = new BufferedReader(new FileReader(source.toFile()));
         BufferedWriter writer = new BufferedWriter(new FileWriter(report.toFile()))) {
        String line;
        int number = 1;
        while ((line = reader.readLine()) != null) {
            writer.write("wiersz " + number++ + ": " + words(line));
            writer.newLine();
        }
    }
    System.out.print(Files.readString(report)); // 3, 0, 2
    Files.delete(source);
    Files.delete(report);
}` },
    15: { prompt: 'Znajdź najdłuższy wiersz tekstu i wypisz jego numer oraz treść. Przy remisie weź pierwszy.', hint: 'Zmieniaj rekord tylko przy >, a nie przy >=.', solution: imp('io.BufferedReader', 'io.IOException', 'io.StringReader') + `public static void main(String[] args) throws IOException {
    String longest = "";
    int longestNumber = 0, number = 0;
    try (BufferedReader reader = new BufferedReader(new StringReader("kot\\nżyrafa\\npies\\nkrowka\\n"))) {
        String line;
        while ((line = reader.readLine()) != null) {
            number++;
            if (line.length() > longest.length()) {
                longest = line;
                longestNumber = number;
            }
        }
    }
    System.out.println(longestNumber + ": " + longest); // 2: żyrafa
}` },
    16: { prompt: 'Zapisz do nowego pliku wiersze w odwrotnej kolejności.', hint: 'Zbierz je na liście i użyj reversed() albo Collections.reverse().', solution: imp(...RW, ...FP, 'util.List') + `public static void main(String[] args) throws IOException {
    Path source = Files.createTempFile("zad", ".txt"), result = Files.createTempFile("wynik", ".txt");
    Files.write(source, List.of("pierwszy", "drugi", "trzeci"));
    List<String> lines;
    try (BufferedReader reader = new BufferedReader(new FileReader(source.toFile()))) {
        lines = reader.lines().toList();
    }
    try (BufferedWriter writer = new BufferedWriter(new FileWriter(result.toFile()))) {
        for (String line : lines.reversed()) { // od Javy 21
            writer.write(line);
            writer.newLine();
        }
    }
    System.out.println(Files.readAllLines(result)); // [trzeci, drugi, pierwszy]
    Files.delete(source);
    Files.delete(result);
}` },
    17: { prompt: 'Dwa pliki mają słowa ułożone alfabetycznie: agrest, gruszka, malina oraz banan, wiśnia. Połącz je w jeden, też alfabetyczny, bez wczytywania całości.', hint: 'Trzymaj po jednym wierszu z każdego pliku. Zapisz mniejszy i w jego miejsce wczytaj następny.', solution: imp(...RW, ...FP, 'util.List') + `public static void main(String[] args) throws IOException {
    Path a = Files.createTempFile("a", ".txt"), b = Files.createTempFile("b", ".txt");
    Path result = Files.createTempFile("wynik", ".txt");
    Files.write(a, List.of("agrest", "gruszka", "malina"));
    Files.write(b, List.of("banan", "wiśnia"));
    try (BufferedReader ra = new BufferedReader(new FileReader(a.toFile()));
         BufferedReader rb = new BufferedReader(new FileReader(b.toFile()));
         BufferedWriter writer = new BufferedWriter(new FileWriter(result.toFile()))) {
        String la = ra.readLine(), lb = rb.readLine();
        while (la != null || lb != null) {
            boolean takeA = lb == null || (la != null && la.compareTo(lb) <= 0);
            writer.write(takeA ? la : lb);
            writer.newLine();
            if (takeA) la = ra.readLine();
            else lb = rb.readLine();
        }
    }
    System.out.println(Files.readAllLines(result)); // [agrest, banan, gruszka, malina, wiśnia]
    for (Path file : List.of(a, b, result)) Files.delete(file);
}` },
    18: { prompt: 'Utwórz plik z 200 tysiącami wierszy. Porównaj czas trzech sposobów: FileReader i read(), BufferedReader i read(), BufferedReader i readLine(). Powtórz 5 razy.', hint: 'Pierwsze pomiary są gorsze, bo Java dopiero przyspiesza kod. Patrz na ostatnie.', solution: imp(...R, 'io.Reader', ...FP, 'util.stream.IntStream') + `static long readChars(Reader source) throws IOException {
    long start = System.nanoTime();
    try (source) {
        while (source.read() != -1) { }
    }
    return (System.nanoTime() - start) / 1_000_000;
}

static long readLines(BufferedReader source) throws IOException {
    long start = System.nanoTime();
    try (source) {
        while (source.readLine() != null) { }
    }
    return (System.nanoTime() - start) / 1_000_000;
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("duzy", ".txt");
    Files.write(file, IntStream.range(0, 200_000).mapToObj(i -> "wiersz numer " + i).toList());
    for (int i = 0; i < 5; i++) {
        long a = readChars(new FileReader(file.toFile()));
        long b = readChars(new BufferedReader(new FileReader(file.toFile())));
        long c = readLines(new BufferedReader(new FileReader(file.toFile())));
        System.out.println("po znaku " + a + " ms, z buforem " + b + " ms, wierszami " + c + " ms");
    }
    Files.delete(file);
}` },
    19: { prompt: 'Z pliku z wierszami „host,localhost”, „port,8080”, „debug,true” zrób mapę w tej samej kolejności. Gdy wiersz nie ma dwóch części, rzuć wyjątek z jego numerem.', hint: 'LinkedHashMap trzyma kolejność. Podział: line.split(",", 2).', solution: imp('io.BufferedReader', 'io.IOException', 'io.StringReader', 'util.LinkedHashMap', 'util.Map') + `static Map<String, String> load(String text) throws IOException {
    Map<String, String> map = new LinkedHashMap<>();
    try (BufferedReader reader = new BufferedReader(new StringReader(text))) {
        String line;
        int number = 0;
        while ((line = reader.readLine()) != null) {
            number++;
            String[] parts = line.split(",", 2);
            if (parts.length < 2) throw new IOException("zły wiersz " + number + ": " + line);
            map.put(parts[0], parts[1]);
        }
    }
    return map;
}

public static void main(String[] args) throws IOException {
    System.out.println(load("host,localhost\\nport,8080\\ndebug,true"));
    // {host=localhost, port=8080, debug=true}
    try {
        load("host,localhost\\nport");
    } catch (IOException e) {
        System.out.println(e.getMessage()); // zły wiersz 2: port
    }
}` },
    20: { prompt: 'Przepisz plik bez powtórzonych wierszy, w kolejności pierwszego pojawienia się. Zapisuj od razu, bez zbierania wszystkiego na końcu.', hint: 'set.add(line) zwraca true tylko za pierwszym razem.', solution: imp(...RW, ...FP, 'util.HashSet', 'util.List', 'util.Set') + `public static void main(String[] args) throws IOException {
    Path source = Files.createTempFile("zad", ".txt"), result = Files.createTempFile("wynik", ".txt");
    Files.write(source, List.of("kot", "pies", "kot", "ryba", "pies"));
    Set<String> seen = new HashSet<>();
    try (BufferedReader reader = new BufferedReader(new FileReader(source.toFile()));
         BufferedWriter writer = new BufferedWriter(new FileWriter(result.toFile()))) {
        String line;
        while ((line = reader.readLine()) != null) {
            if (seen.add(line)) {
                writer.write(line);
                writer.newLine();
            }
        }
    }
    System.out.println(Files.readAllLines(result)); // [kot, pies, ryba]
    Files.delete(source);
    Files.delete(result);
}` },
    21: { prompt: 'Utwórz log z 300 wierszami w postaci „12:00:05 [WARN] wpis 5”, z losowym poziomem INFO, WARN lub ERROR. Policz wiersze każdego poziomu i sprawdź, czy suma to 300.', hint: 'Poziom wytnij spomiędzy nawiasów: substring(indexOf("[") + 1, indexOf("]")).', solution: imp(...RW, ...FP, 'util.Map', 'util.Random', 'util.TreeMap') + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("app", ".log");
    String[] levels = {"INFO", "WARN", "ERROR"};
    Random random = new Random(42);
    try (BufferedWriter writer = new BufferedWriter(new FileWriter(file.toFile()))) {
        for (int i = 0; i < 300; i++) {
            writer.write(String.format("12:%02d:%02d [%s] wpis %d", i / 60, i % 60, levels[random.nextInt(3)], i));
            writer.newLine();
        }
    }
    Map<String, Integer> counts = new TreeMap<>();
    try (BufferedReader reader = new BufferedReader(new FileReader(file.toFile()))) {
        String line;
        while ((line = reader.readLine()) != null) {
            String level = line.substring(line.indexOf("[") + 1, line.indexOf("]"));
            counts.merge(level, 1, Integer::sum);
        }
    }
    System.out.println(counts);
    System.out.println(counts.values().stream().mapToInt(n -> n).sum()); // 300
    Files.delete(file);
}` },
    22: { prompt: 'Z logu wybierz wiersze z poziomem [ERROR] i dopisz je na końcu pliku errors.log, w którym coś już jest. Wiersz „[INFO] brak ERROR” nie pasuje.', hint: 'Szukaj "[ERROR]" z nawiasami. Do dopisywania: new FileWriter(plik, true).', solution: imp(...RW, ...FP, 'util.List') + `public static void main(String[] args) throws IOException {
    Path log = Files.createTempFile("app", ".log"), errors = Files.createTempFile("errors", ".log");
    Files.write(errors, List.of("[ERROR] z wczoraj"));
    Files.write(log, List.of("[INFO] start", "[ERROR] brak sieci", "[INFO] brak ERROR", "[ERROR] dysk"));
    try (BufferedReader reader = new BufferedReader(new FileReader(log.toFile()));
         BufferedWriter writer = new BufferedWriter(new FileWriter(errors.toFile(), true))) {
        String line;
        while ((line = reader.readLine()) != null) {
            if (line.contains("[ERROR]")) {
                writer.write(line);
                writer.newLine();
            }
        }
    }
    System.out.println(Files.readAllLines(errors)); // z wczoraj, brak sieci, dysk
    Files.delete(log);
    Files.delete(errors);
}` },
    23: { prompt: 'Każdy wiersz powinien mieć 3 pola oddzielone przecinkami. Wypisz numery i treść złych wierszy. Wiersz „Celina,40,” ma trzy pola, choć ostatnie jest puste.', hint: 'split(",", -1) zachowuje puste pola na końcu, a zwykłe split(",") je gubi.', solution: imp('io.BufferedReader', 'io.IOException', 'io.StringReader') + `public static void main(String[] args) throws IOException {
    String data = "Ala,30,Warszawa\\nBartek,25\\nCelina,40,\\nDamian,35,Gdańsk,x";
    try (BufferedReader reader = new BufferedReader(new StringReader(data))) {
        String line;
        int number = 0;
        while ((line = reader.readLine()) != null) {
            number++;
            int fields = line.split(",", -1).length;
            if (fields != 3) System.out.println(number + ": pól " + fields + ", " + line);
        }
    }
    // 2: pól 2, Bartek,25
    // 4: pól 4, Damian,35,Gdańsk,x
}` },
    24: { prompt: 'Wypisz 3 najczęstsze słowa z tekstu „ala ma kota”, „kot ma alę”, „ala ma psa”. Przy tej samej liczbie decyduje alfabet.', hint: 'Posortuj wpisy mapy: najpierw liczba malejąco, potem słowo.', solution: imp('io.BufferedReader', 'io.IOException', 'io.StringReader', 'util.Comparator', 'util.HashMap', 'util.Map') + `public static void main(String[] args) throws IOException {
    Map<String, Integer> counts = new HashMap<>();
    try (BufferedReader reader = new BufferedReader(new StringReader("ala ma kota\\nkot ma alę\\nala ma psa"))) {
        String line;
        while ((line = reader.readLine()) != null) {
            for (String word : line.split("\\\\s+")) counts.merge(word, 1, Integer::sum);
        }
    }
    counts.entrySet().stream()
        .sorted(Map.Entry.<String, Integer>comparingByValue(Comparator.reverseOrder())
            .thenComparing(Map.Entry.comparingByKey()))
        .limit(3)
        .forEach(System.out::println); // ma=3, ala=2, alę=1
}` },
    25: { prompt: 'Napisz readPage(plik, strona, ile), która zwraca wiersze danej strony. Dla 45 wierszy po 20 sprawdź strony 1, 3 i 4.', hint: 'lines().skip((strona - 1) * ile).limit(ile). Wynik zbierz, zanim zamkniesz plik.', solution: imp(...R, ...FP, 'util.List', 'util.stream.IntStream') + `static List<String> readPage(Path file, int page, int size) throws IOException {
    try (BufferedReader reader = new BufferedReader(new FileReader(file.toFile()))) {
        return reader.lines().skip((long) (page - 1) * size).limit(size).toList();
    }
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    Files.write(file, IntStream.rangeClosed(1, 45).mapToObj(i -> "w" + i).toList());
    System.out.println(readPage(file, 1, 20).getFirst()); // w1
    System.out.println(readPage(file, 3, 20)); // [w41, w42, w43, w44, w45]
    System.out.println(readPage(file, 4, 20)); // []
    Files.delete(file);
}` },
    26: { prompt: 'Połącz app.log.2, app.log.1 i app.log w jeden plik, od najstarszego. Przed każdą częścią wpisz nazwę pliku. Brakujący plik pomiń.', hint: 'Większy numer oznacza starszy plik. Sprawdź Files.exists().', solution: imp(...RW, ...FP, 'util.List') + `public static void main(String[] args) throws IOException {
    Path dir = Files.createTempDirectory("logi");
    Files.write(dir.resolve("app.log.2"), List.of("najstarszy"));
    Files.write(dir.resolve("app.log"), List.of("najnowszy")); // app.log.1 celowo nie ma
    Path all = dir.resolve("razem.log");
    try (BufferedWriter writer = new BufferedWriter(new FileWriter(all.toFile()))) {
        for (String name : List.of("app.log.2", "app.log.1", "app.log")) {
            Path part = dir.resolve(name);
            if (!Files.exists(part)) continue;
            writer.write("--- " + name);
            writer.newLine();
            try (BufferedReader reader = new BufferedReader(new FileReader(part.toFile()))) {
                String line;
                while ((line = reader.readLine()) != null) {
                    writer.write(line);
                    writer.newLine();
                }
            }
        }
    }
    System.out.println(Files.readAllLines(all)); // [--- app.log.2, najstarszy, --- app.log, najnowszy]
    for (String name : List.of("app.log.2", "app.log", "razem.log")) Files.delete(dir.resolve(name));
    Files.delete(dir);
}` },
    27: { prompt: 'Porównaj dwa teksty wiersz po wierszu i wypisz różnice z numerami. Teksty: a, b, c oraz a, X, c, d. Dodatkowy wiersz też jest różnicą.', hint: 'Pętla trwa, dopóki choć jeden wiersz nie jest null. Do porównania użyj Objects.equals().', solution: imp('io.BufferedReader', 'io.IOException', 'io.StringReader', 'util.Objects') + `public static void main(String[] args) throws IOException {
    try (BufferedReader ra = new BufferedReader(new StringReader("a\\nb\\nc"));
         BufferedReader rb = new BufferedReader(new StringReader("a\\nX\\nc\\nd"))) {
        String la = ra.readLine(), lb = rb.readLine();
        for (int number = 1; la != null || lb != null; number++) {
            if (!Objects.equals(la, lb)) System.out.println(number + ": " + la + " / " + lb);
            la = ra.readLine();
            lb = rb.readLine();
        }
    }
    // 2: b / X
    // 4: null / d
}` },
    28: { prompt: 'Do każdego wiersza dopisz | i sumę numerów jego znaków. Napisz też isValid(wiersz), która sprawdza sumę. Zepsuj jeden znak i pokaż wynik.', hint: 'Podziel wiersz na ostatnim |, bo | może być też w treści: lastIndexOf().', solution: imp('io.BufferedReader', 'io.BufferedWriter', 'io.IOException', 'io.StringReader', 'io.StringWriter') + `static int sum(String text) {
    return text.chars().sum();
}

static boolean isValid(String line) {
    int bar = line.lastIndexOf('|');
    return Integer.parseInt(line.substring(bar + 1)) == sum(line.substring(0, bar));
}

public static void main(String[] args) throws IOException {
    StringWriter result = new StringWriter();
    try (BufferedReader reader = new BufferedReader(new StringReader("kot\\na|b"));
         BufferedWriter writer = new BufferedWriter(result)) {
        String line;
        while ((line = reader.readLine()) != null) {
            writer.write(line + "|" + sum(line));
            writer.newLine();
        }
    }
    result.toString().lines().forEach(l -> System.out.println(l + " " + isValid(l)));
    // kot|334 true, a|b|319 true
    System.out.println(isValid("kos|334")); // false
    System.out.println(isValid("tok|334")); // true, zamiany miejsc ta suma nie widzi
}` },
    29: { prompt: 'Wczytaj ustawienia w postaci klucz=wartość. Pomiń puste wiersze i te od #. Wartość może zawierać znak =, a wokół = mogą być spacje.', hint: 'split("=", 2) dzieli tylko raz. Spacje usuń przez strip().', solution: imp('io.BufferedReader', 'io.IOException', 'io.StringReader', 'util.LinkedHashMap', 'util.Map') + `public static void main(String[] args) throws IOException {
    String text = "# serwer\\nhost = localhost\\n\\nport=8080\\nurl=http://a.pl?x=1\\n";
    Map<String, String> config = new LinkedHashMap<>();
    try (BufferedReader reader = new BufferedReader(new StringReader(text))) {
        String line;
        while ((line = reader.readLine()) != null) {
            line = line.strip();
            if (line.isEmpty() || line.startsWith("#")) continue;
            String[] parts = line.split("=", 2);
            if (parts.length == 2) config.put(parts[0].strip(), parts[1].strip());
        }
    }
    System.out.println(config); // {host=localhost, port=8080, url=http://a.pl?x=1}
}` },
    30: { prompt: 'Utwórz plik z 10 tysiącami wierszy „java kod test java”. Policz słowa, trzymając w pamięci jeden wiersz naraz. Raport od najczęstszych zapisz do drugiego pliku i podaj czas.', hint: 'Mapa rośnie z liczbą różnych słów, a nie z długością pliku.', solution: imp(...RW, ...FP, 'util.Collections', 'util.HashMap', 'util.List', 'util.Map') + `public static void main(String[] args) throws IOException {
    Path source = Files.createTempFile("duzy", ".txt"), report = Files.createTempFile("raport", ".txt");
    Files.write(source, Collections.nCopies(10_000, "java kod test java"));
    long start = System.nanoTime();
    Map<String, Integer> counts = new HashMap<>();
    try (BufferedReader reader = new BufferedReader(new FileReader(source.toFile()))) {
        String line;
        while ((line = reader.readLine()) != null) {
            for (String word : line.split(" ")) counts.merge(word, 1, Integer::sum);
        }
    }
    List<Map.Entry<String, Integer>> sorted = counts.entrySet().stream()
        .sorted(Map.Entry.<String, Integer>comparingByValue().reversed()
            .thenComparing(Map.Entry.comparingByKey()))
        .toList();
    try (BufferedWriter writer = new BufferedWriter(new FileWriter(report.toFile()))) {
        for (Map.Entry<String, Integer> entry : sorted) {
            writer.write(entry.getKey() + " " + entry.getValue());
            writer.newLine();
        }
    }
    System.out.println((System.nanoTime() - start) / 1_000_000 + " ms");
    System.out.println(Files.readAllLines(report)); // [java 20000, kod 10000, test 10000]
    Files.delete(source);
    Files.delete(report);
}` },
  },
  quiz: {
    1: Q('C', 'Co daje nakładka z buforem przy dużym pliku?', ['Mniejszy plik na dysku', 'Pewność, że plik istnieje', 'Rzadsze sięganie do pliku', 'Automatyczne sortowanie wierszy'], 'Bierze naraz tysiące znaków i oddaje je z pamięci. Pamięć jest dużo szybsza niż dysk.'),
    2: Q('A', 'new BufferedReader(new FileReader("a.txt")). Kto otwiera plik?', ['FileReader', 'BufferedReader', 'Oba', 'Nikt, dopiero readLine()'], 'BufferedReader tylko dostaje gotowy Reader i dokłada bufor. Taki układ to dekorator.'),
    3: Q('B', 'Ile znaków mieści zwykle bufor BufferedReader?', ['80, czyli jeden wiersz', 'Około 8 tysięcy', 'Cały plik', 'Milion'], 'Dokładnie 8192. Dlatego pamięci starczy nawet przy pliku 50 GB.'),
    4: Q('B', 'Ten sam plik czytasz znak po znaku albo przez readLine(). Co jest zwykle szybsze?', ['Znak po znaku', 'readLine()', 'Oba tak samo', 'Zależy od nazwy pliku'], 'Milion znaków to milion wywołań read(), a wierszy jest dużo mniej.'),
    5: Q('C', 'Kiedy bufor pomaga najbardziej?', ['Przy jednym krótkim napisie', 'Przy pustym pliku', 'Przy wielu małych odczytach lub zapisach', 'Gdy plik ma krótką nazwę'], 'Skleja je w duże porcje. Jeden zapis dużego napisu i tak jest już dużą porcją.'),
    6: Q('D', 'Który zapis jest poprawny?', ['new BufferedReader("a.txt")', 'new FileReader(new BufferedReader("a.txt"))', 'BufferedReader.open("a.txt")', 'new BufferedReader(new FileReader("a.txt"))'], 'BufferedReader przyjmuje Reader, a nie nazwę pliku.'),
    7: Q('B', 'Chcesz skopiować zdjęcie z buforem. Czy BufferedReader się nada?', ['Tak, bufor pasuje do wszystkiego', 'Nie, on czyta litery', 'Tak, z dużym buforem', 'Nie, zdjęć nie da się buforować'], 'Do bajtów jest BufferedInputStream z następnej lekcji.'),
    8: Q('A', 'Chcesz zmierzyć, ile trwa odczyt. Czego użyć?', ['System.nanoTime()', 'new Date()', 'Thread.sleep()', 'reader.time()'], 'Odejmij wynik sprzed odczytu od wyniku po nim. nanoTime() nie zmieni się, gdy ktoś przestawi zegar.'),
    9: Q('C', 'Drugi odczyt tego samego pliku trwa dużo krócej niż pierwszy. Czemu?', ['Plik się skrócił', 'BufferedReader pamięta poprzedni raz', 'System zatrzymał go w pamięci', 'Drugi czyta co drugi wiersz'], 'Dlatego przy porównaniach zrób kilka powtórzeń. Pomaga też to, że Java przyspiesza kod w trakcie.'),
    10: Q('A', 'Plik ma trzy wiersze. Czy BufferedReader ma sens?', ['Tak, dla wygody readLine()', 'Nie, będzie dużo wolniej', 'Nie, trzeba minimum 100 wierszy', 'Tak, bo inaczej się nie skompiluje'], 'Różnicy w czasie nie zauważysz, ale kod będzie krótszy.'),
    11: Q('A', 'Co zapisuje newLine()?', ['Przejście do nowego wiersza', 'Numer wiersza', 'Spację', 'Napis "newLine"'], 'Używa zapisu właściwego dla systemu, na którym działa program.'),
    12: Q('A', 'Ten sam program zapisuje newLine() na Windows i na Linuksie. Czym różnią się pliki?', ['Windows ma \\r\\n, Linux \\n', 'Niczym', 'Linux ma puste wiersze', 'Windows ma wielkie litery'], 'Plik z Windows jest o jeden znak na wiersz dłuższy. readLine() poradzi sobie z oboma.'),
    13: Q('A', 'Piszesz długi raport i chcesz go podejrzeć, zanim program się skończy. Co wywołać?', ['flush()', 'newLine()', 'readLine()', 'mark()'], 'Wysyła bufor do pliku i pozwala pisać dalej.'),
    14: Q('C', 'Zamykasz BufferedWriter. Co dzieje się z FileWriter w środku?', ['Zostaje otwarty', 'Zostaje wyczyszczony', 'Też się zamyka', 'Rzuca wyjątek'], 'Najpierw dostaje resztę tekstu z bufora, a potem jest zamykany.'),
    15: Q('A', 'try (BufferedWriter w = new BufferedWriter(new FileWriter(f))). Co jeszcze trzeba zamknąć?', ['Nic', 'FileWriter', 'File', 'System.out'], 'Zamknięcie nakładki zamyka wszystko, co w niej jest.'),
    16: Q('A', 'Plik ma trafić na serwer, który wymaga dokładnie \\n. Czego użyć?', ['write("\\n")', 'newLine()', 'println()', 'flush()'], 'newLine() na Windows zapisałoby \\r\\n. Gdy format jest z góry ustalony, wpisz znak sam.'),
    17: Q('C', 'Co można podać do new BufferedWriter( ... )?', ['Tylko FileWriter', 'Nazwę pliku', 'Każdy Writer', 'Każdy OutputStream'], 'Na przykład StringWriter w teście. Strumień bajtów trzeba najpierw owinąć w OutputStreamWriter.'),
    18: Q('C', 'Masz BufferedWriter. Czy zapiszesz pojedynczy znak przez write(\'x\')?', ['Nie, tylko całe wiersze', 'Nie, tylko po flush()', 'Tak, jak w każdym Writer', 'Tak, ale doda nowy wiersz'], 'Nakładka niczego nie zabiera, tylko dokłada bufor i newLine().'),
    19: Q('D', 'Zapisano 10 wierszy, a plik jest pusty. Czego brakuje?', ['newLine()', 'true w FileWriter', 'Większego bufora', 'close() albo flush()'], 'Dziesięć wierszy mieści się w buforze, więc nic nie zmusiło go do wysłania tekstu.'),
    20: Q('D', 'Wywołujesz newLine() dwa razy z rzędu. Co będzie w pliku?', ['Nic', 'Poleci wyjątek', 'Drugie wywołanie jest pomijane', 'Pusty wiersz'], 'Pierwsze kończy bieżący wiersz, drugie kończy następny, w którym nic nie ma.'),
    21: Q('B', 'Co daje readLine() dla pliku „ala\\nkot”?', ['ala\\n', 'ala', 'a', 'ala kot'], 'Jeden wiersz, bez znaku końca. „kot” dostaniesz przy następnym wywołaniu.'),
    22: Q('B', 'Składasz wiersze z readLine() w jeden tekst i wszystko się skleja. Czemu?', ['Bufor jest za mały', 'readLine() nie oddaje znaku końca', 'Brakuje flush()', 'Plik nie ma wierszy'], 'Dopisz "\\n" sam albo zbierz tekst przez String.join("\\n", lista).'),
    23: Q('D', 'Kiedy pętla z readLine() ma się skończyć?', ['Gdy wiersz jest pusty', 'Gdy wynik to -1', 'Gdy poleci wyjątek', 'Gdy wynik to null'], '-1 daje read(), bo zwraca liczbę. readLine() zwraca napis, więc brak oznacza null.'),
    24: Q('A', 'Pętla ma warunek: while (!(w = r.readLine()).isEmpty()). Co jest źle?', ['Zatrzyma się na pustym wierszu', 'Pominie pierwszy wiersz', 'Przeczyta plik dwa razy', 'Nic'], 'A gdy pustego wiersza nie ma, na końcu pliku poleci NullPointerException.'),
    25: Q('C', 'Która pętla wypisze wszystkie wiersze?', ['while (r.readLine() != null) wypisz(r.readLine())', 'while (r.read() != -1) wypisz(r.readLine())', 'while ((w = r.readLine()) != null) wypisz(w)', 'for (String w : r) wypisz(w)'], 'Pierwsza gubi co drugi wiersz, druga pierwszy znak każdego.'),
    26: Q('C', 'W teście masz napis z trzema wierszami. Jak czytać go przez readLine()?', ['new BufferedReader(tekst)', 'new FileReader(tekst)', 'new BufferedReader(new StringReader(tekst))', 'tekst.readLine()'], 'BufferedReader przyjmie każdy Reader, a StringReader czyta z napisu.'),
    27: Q('C', 'Co wypisze:', ['ala kot', 'ala o', 'ala k', 'a l'], 'readLine() zabrało cały pierwszy wiersz ze znakiem końca. read() daje pierwszy znak następnego.', M('', 'BufferedReader r = new BufferedReader(new StringReader("ala\\nkot"));\nSystem.out.println(r.readLine() + " " + (char) r.read());')),
    28: Q('C', 'Co wypisze:', ['a b', 'a 98', 'a -1', 'wyjątek'], 'BufferedReader wziął na zapas cały tekst, więc w środku nic już nie ma. Czytaj tylko przez nakładkę.', M('', 'Reader srodek = new StringReader("a\\nb\\nc");\nBufferedReader r = new BufferedReader(srodek);\nSystem.out.println(r.readLine() + " " + srodek.read());')),
    29: Q('A', 'Plik zapisano na Windows, a czytasz go na Linuksie przez readLine(). Czy zostanie znak \\r?', ['Nie, readLine() go usunie', 'Tak, na końcu wierszy', 'Tak, na początku', 'Poleci wyjątek'], 'Zna trzy zakończenia: \\n, \\r\\n i samo \\r. Kłopot masz dopiero, gdy sam dzielisz tekst na \\n.'),
    30: Q('A', 'Reader r = new BufferedReader(...); r.readLine() się nie kompiluje. Czemu?', ['Typ zmiennej Reader nie ma readLine()', 'Brakuje rzutowania na String', 'Plik nie jest otwarty', 'readLine() jest prywatne'], 'Zapisz zmienną jako BufferedReader albo użyj var.'),
    31: Q('D', 'write("A"); newLine(); write("B"); close(). Ile wierszy odczytasz?', ['1', '3', '0', '2'], 'Ostatni wiersz nie musi kończyć się znakiem nowego wiersza.'),
    32: Q('D', 'Co da pierwsze readLine() w pustym pliku?', ['""', '-1', 'wyjątek', 'null'], 'Nie ma żadnego wiersza. Pusty napis oznaczałby, że wiersz jest, tylko nic w nim nie ma.'),
    33: Q('A', 'Co wypisze:', ['[] null', 'null null', '[] []', '[\\n] null'], 'Jest jeden pusty wiersz, a po nim koniec.', M('', 'BufferedReader r = new BufferedReader(new StringReader("\\n"));\nSystem.out.println("[" + r.readLine() + "] " + r.readLine());')),
    34: Q('C', 'Co wypisze:', ['1', '4', '3', '2'], 'Środkowy, pusty wiersz też się liczy. Znak końca po „c” nie tworzy czwartego.', M('', 'BufferedReader r = new BufferedReader(new StringReader("a\\n\\nc\\n"));\nint n = 0;\nwhile (r.readLine() != null) n++;\nSystem.out.println(n);')),
    35: Q('A', 'Zamykasz tylko FileReader ze środka, a potem wołasz readLine(). Co jest pewne?', ['To błąd w kodzie, trzymaj się nakładki', 'Plik otworzy się sam', 'Zawsze dostaniesz null', 'Zawsze dostaniesz cały plik'], 'Część wierszy może jeszcze przyjść z bufora, a potem poleci wyjątek. Trudno to przewidzieć.'),
    36: Q('D', 'write("X\\nY") i close(). Ile wierszy ma plik?', ['1, bo write() było jedno', '0', '3', '2'], 'O wierszach decydują znaki końca, a nie liczba wywołań.'),
    37: Q('B', 'r.readLine().length() rzuca NullPointerException. Kiedy?', ['Gdy wiersz jest pusty', 'Gdy plik się skończył', 'Gdy wiersz jest długi', 'Gdy plik ma polskie litery'], 'Na końcu readLine() daje null. Pusty wiersz dałby po prostu długość 0.'),
    38: Q('B', 'Wywołujesz write() na zamkniętym BufferedWriter. Co się stanie?', ['Tekst trafi do bufora', 'Poleci IOException', 'Plik otworzy się znowu', 'Nic'], 'Bufora już nie ma. Drugi raz close() można za to wywołać bez szkody.'),
    39: Q('B', 'try (BufferedReader r = new BufferedReader(new FileReader("brak.txt"))). Pliku nie ma. Co się stanie?', ['r będzie null', 'Poleci FileNotFoundException', 'readLine() da null', 'Powstanie pusty plik'], 'FileReader jest tworzony jako pierwszy i to on zgłosi błąd.'),
    40: Q('C', 'Pętla 3 razy robi write("x"), ale bez newLine(). Co zobaczysz przez readLine()?', ['Trzy razy x', 'x', 'xxx', 'null'], 'Nikt nie zakończył wiersza, więc wszystko jest w jednym.'),
    41: Q('C', 'Łączysz dwa posortowane pliki w jeden posortowany. Ile wierszy trzymasz w pamięci?', ['Wszystkie z obu', 'Wszystkie z mniejszego', 'Po jednym z każdego', 'Żadnego'], 'Zapisujesz mniejszy i dobierasz następny z tego samego pliku.'),
    42: Q('A', 'Porównujesz dwa logi po 20 GB. Czemu czytać oba w jednej pętli?', ['Pamięci starczy na dwa wiersze', 'Szybciej się posortują', 'Bo nie da się inaczej', 'Żeby pliki się zamknęły'], 'Dwie pełne listy nie zmieściłyby się w pamięci.'),
    43: Q('A', 'Liczysz słowa w ogromnym pliku przez readLine(). Od czego zależy zużycie pamięci?', ['Od liczby różnych słów', 'Od długości pliku', 'Od liczby wierszy', 'Od nazwy pliku'], 'Wiersze przychodzą i znikają, zostaje tylko mapa ze słowami.'),
    44: Q('A', 'Wiersz "Ala,30," ma trzy pola, a split(",") daje 2. Jak to naprawić?', ['split(",", -1)', 'split(",,")', 'split(",") + 1', 'trim()'], 'Zwykłe split() wyrzuca puste pola z końca. -1 każe je zachować.'),
    45: Q('A', 'Są pliki app.log, app.log.1 i app.log.2. Który jest najstarszy?', ['app.log.2', 'app.log', 'app.log.1', 'Nie wiadomo'], 'Przy każdej zmianie numer rośnie o jeden, więc największy ma ten, który czeka najdłużej.'),
    46: Q('D', 'counts.merge(slowo, 1, Integer::sum). Co robi dla nowego słowa?', ['Rzuca wyjątek', 'Nic', 'Wpisuje 0', 'Wpisuje 1'], 'Dla znanego słowa dodałoby 1 do tego, co jest.'),
    47: Q('B', 'Chcesz 10 najczęstszych słów z mapy. Co zrobić z wpisami?', ['Wypisać pierwsze 10 z HashMap', 'Posortować po liczbie i wziąć limit(10)', 'Posortować po słowie', 'Usunąć te z liczbą 1'], 'HashMap nie trzyma żadnej kolejności, więc pierwsze 10 byłoby przypadkowe.'),
    48: Q('B', 'Pokazujesz log po 20 wierszy na stronę. Czemu strona 5000 ładuje się długo?', ['Wiersze na końcu są dłuższe', 'Trzeba przeczytać wszystko przed nią', 'Bufor ma tylko 20 wierszy', 'Strony są sortowane'], 'Wiersze mają różną długość, więc nie wiadomo, w którym miejscu pliku zacząć.'),
    49: Q('D', 'Dopisujesz do wiersza sumę numerów znaków. Jakiej zmiany ta suma nie wykryje?', ['„kot” na „kos”', 'Dodania litery', 'Usunięcia litery', '„kot” na „tok”'], 'Te same litery w innej kolejności dają tę samą sumę. Lepsze sumy, np. CRC32, to wykrywają.'),
    50: Q('C', 'Przerabiasz plik wiersz po wierszu do nowego. Jak wygląda pętla?', ['write(), readLine(), close()', 'readLine() i flush()', 'readLine(), zmiana, write(), newLine()', 'read(), read(), newLine()'], 'Nie zapisuj wprost do pliku, który czytasz. Otwarcie go do zapisu od razu by go wyczyściło.'),
    51: Q('D', 'Dwa wątki piszą do jednego BufferedWriter: write() i potem newLine(). Co może się stać?', ['Kod się nie skompiluje', 'Poleci wyjątek', 'Zapisze tylko pierwszy', 'Dwa teksty trafią do jednego wiersza'], 'Drugi wątek może wejść między write() a newLine(). Zapisuj wiersz jednym write(s + "\\n").'),
    52: Q('B', 'new BufferedReader(reader, 65536). Co oznacza liczba?', ['Limit wierszy', 'Rozmiar bufora w znakach', 'Limit czasu', 'Miejsce startu w pliku'], 'Większy bufor rzadko coś daje. Zmieniaj go dopiero po zmierzeniu czasu.'),
    53: Q('D', 'Plik zawiera same liczby po spacji: „3 15 8”. Co jest najwygodniejsze?', ['read()', 'BufferedReader.mark()', 'BufferedWriter', 'Scanner i nextInt()'], 'Przy BufferedReader trzeba by samemu podzielić wiersz i użyć Integer.parseInt(). Za to działa on szybciej.'),
    54: Q('A', 'Jak wybrać z pliku wiersze z „ERROR” bez pętli?', ['reader.lines().filter(w -> w.contains("ERROR"))', 'reader.readLine("ERROR")', 'reader.find("ERROR")', 'reader.lines("ERROR")'], 'lines() daje strumień wierszy, więc działają na nim filter(), map() i toList().'),
    55: Q('A', 'Co PrintWriter ma wygodniejszego niż BufferedWriter?', ['println(), czyli tekst i nowy wiersz naraz', 'Większy bufor na tekst i liczby', 'Czytanie wierszy', 'Sam się zamyka'], 'Tutaj potrzebujesz write() i newLine(). PrintWriter poznasz w tym rozdziale.'),
    56: Q('A', 'Polskie litery są zepsute, a czytasz przez BufferedReader. Gdzie poprawić kodowanie?', ['W FileReader, który jest w środku', 'W readLine()', 'W rozmiarze bufora', 'W newLine()'], 'Nakładka dostaje już gotowe znaki. Napisz np. new FileReader(plik, StandardCharsets.UTF_8).'),
    57: Q('D', 'Files.newBufferedReader(path) i plik zapisany w ISO-8859-2 z literą ł. Co się stanie?', ['Litera będzie dobra', 'Zobaczysz znak zapytania', 'Plik się zmieni', 'Poleci MalformedInputException'], 'Ta metoda pilnuje UTF-8. FileReader po cichu wstawiłby znak zastępczy.'),
    58: Q('C', 'write("poniedziałek", 0, 3) na BufferedWriter. Co zapisze?', ['0 i 3', 'Trzy razy cały napis', 'pon', 'iedziałek'], 'Trzy znaki od miejsca 0. To samo da substring(0, 3).'),
    59: Q('C', 'Otwierasz ten sam plik dwoma BufferedReader. Jeden przeczytał 5 wierszy. Co odda drugi?', ['Szósty wiersz', 'null', 'Pierwszy wiersz', 'Piąty wiersz'], 'Każdy pamięta własne miejsce. Nic o sobie nie wiedzą.'),
    60: Q('B', 'Kolega pisze new FileWriter(f) i 100 tysięcy razy write(). Co zmienić?', ['Dodać flush() w pętli', 'Owinąć FileWriter w BufferedWriter', 'Otwierać plik w pętli', 'Zapisać nazwę pliku krócej'], 'Jedna zmiana w linii, a reszta kodu zostaje bez zmian.'),
    61: Q('A', 'Czy BufferedReader zadziała w starym programie na Javie 6?', ['Tak, jest w Javie od wersji 1.1', 'Nie, przyszedł z Javą 8', 'Nie, trzeba Javy 21', 'Tak, ale bez readLine()'], 'Nowsza, z Javy 8, jest tylko metoda lines().'),
    62: Q('C', 'BufferedReader na InputStreamReader na FileInputStream. Co robi środkowy?', ['Otwiera plik', 'Trzyma bufor', 'Zamienia bajty na znaki', 'Zamyka plik'], 'Pierwszy od środka daje bajty, ostatni daje wiersze.'),
    63: Q('B', 'Dane przychodzą z sieci jako InputStream. Jak czytać je wierszami?', ['new BufferedReader(in)', 'new BufferedReader(new InputStreamReader(in, UTF_8))', 'new FileReader(in)', 'in.readLine()'], 'BufferedReader chce znaków, więc po drodze musi być zamiana bajtów na znaki.'),
    64: Q('B', 'Czytasz z sieci i boisz się, że read() będzie czekać. Co sprawdzić?', ['length()', 'ready()', 'close()', 'newLine()'], 'true znaczy, że coś można przeczytać od razu. false nie oznacza końca danych, więc nie rób z tego warunku pętli.'),
    65: Q('B', 'Przeczytałeś cały plik i chcesz zacząć od nowa. Co jest najprostsze?', ['reader.restart()', 'Otworzyć plik jeszcze raz', 'reader.close() i readLine()', 'reader.flush()'], 'reset() wraca tylko do miejsca zapamiętanego przez mark(), i to niezbyt odległego.'),
    66: Q('B', 'Co wypisze:', ['abc', 'aba', 'aab', 'wyjątek'], 'mark() zapamiętało początek. Po a i b reset() wrócił tam, więc znowu jest a.', M('', 'BufferedReader r = new BufferedReader(new StringReader("abc"));\nr.mark(10);\nString s = "" + (char) r.read() + (char) r.read();\nr.reset();\nSystem.out.println(s + (char) r.read());')),
    67: Q('C', 'Co oznacza 100 w reader.mark(100)?', ['Numer wiersza', 'Miejsce w pliku', 'Ile znaków można przeczytać przed reset()', 'Liczbę powrotów'], 'Dla tylu BufferedReader gwarantuje powrót. Po dalszym czytaniu reset() może rzucić wyjątek.'),
    68: Q('C', 'Używasz reader.lines().toList(). Kto zamknie plik?', ['toList()', 'lines()', 'Ty, np. przez try ( ... )', 'Java po minucie'], 'Koniec strumienia wierszy nie zamyka pliku pod spodem.'),
    69: Q('D', 'Metoda zwraca reader.lines() z wnętrza try ( ... ). Czemu potem jest wyjątek?', ['lines() zwraca null', 'Wierszy jest za dużo', 'Brakuje flush()', 'Plik jest już zamknięty'], 'Strumień czyta wiersze dopiero, gdy ktoś go używa. Zwróć gotową listę: lines().toList().'),
    70: Q('A', 'Co łączy BufferedReader, InputStreamReader i BufferedInputStream?', ['Nakłada się je na inny obiekt', 'Same otwierają plik', 'Dają całe wiersze', 'Służą do zapisu'], 'Dzięki temu składasz tylko to, czego potrzebujesz, jak klocki.'),
    71: Q('C', 'Program ma otwarty BufferedWriter i obok czyta ten sam plik. Czemu nie widzi ostatnich wierszy?', ['Odczyt jest za szybki', 'Plik jest za duży', 'Siedzą jeszcze w buforze', 'Wiersze zapisują się od tyłu'], 'Najpierw zamknij zapis albo wywołaj flush(), a potem czytaj.'),
    72: Q('D', 'Program zapisał 5000 wierszy bez close(). Czemu w pliku jest część, urwana w pół wiersza?', ['Plik ma limit 8 KB', 'newLine() zawiodło', 'Dysk jest pełny', 'Reszta została w buforze'], 'Bufor wysyła pełne porcje, a ostatnia, niepełna, czeka na close().'),
    73: Q('B', 'Kod bez close() działa w teście, bo wierszy jest dużo. Czy jest dobry?', ['Tak, plik się zapisał', 'Nie, sprawdź, czy jest ostatni wiersz', 'Tak, jeśli brak wyjątku', 'Nie, bo test był za długi'], 'Java nie zgłosi zgubionego końca. Użyj try ( ... ), a problem zniknie.'),
    74: Q('B', 'Co daje System.lineSeparator()?', ['Zawsze \\n', 'Zakończenie wiersza tego systemu', 'Długość wiersza', 'Numer wiersza'], 'Na Windows ma dwa znaki. To samo zapisuje newLine().'),
    75: Q('A', 'Test porównuje cały plik z napisem "a\\nb\\n". Przechodzi na Linuksie, a na Windows nie. Czemu?', ['newLine() dało tam \\r\\n', 'Windows zmienia litery', 'Plik jest jeszcze otwarty', 'Test jest za szybki'], 'Porównuj listy wierszy z Files.readAllLines() albo zapisuj zawsze \\n.'),
    76: Q('D', 'Wpisujesz wiersze pliku do tablicy na 10 miejsc. Kiedy to się zepsuje?', ['Gdy wierszy jest 9', 'Gdy wiersz jest pusty', 'Nigdy', 'Gdy wierszy jest 11'], 'Liczby wierszy zwykle nie znasz z góry. ArrayList urośnie sama.'),
    77: Q('D', 'Czemu try ( ... ) jest przy BufferedWriter jeszcze ważniejsze niż przy czytaniu?', ['Zapis jest dłuższy', 'Czytanie zamyka się samo', 'Bez niego się nie skompiluje', 'Bez zamknięcia ginie tekst'], 'Przy czytaniu tylko trzymasz otwarty plik. Przy zapisie tracisz dane.'),
    78: Q('C', 'try (r = czytnik; w = zapis). Czytnik otworzył się, a zapis rzucił wyjątek. Co z czytnikiem?', ['Zostanie otwarty', 'Przeczyta plik do końca', 'Zostanie zamknięty', 'Rzuci drugi wyjątek'], 'Java zamyka wszystko, co zdążyło się otworzyć.'),
    79: Q('D', 'Na dysku skończyło się miejsce. Kiedy BufferedWriter to zgłosi?', ['Przy new', 'Zawsze przy pierwszym write()', 'Nigdy', 'Nawet dopiero przy flush() lub close()'], 'Wcześniej tekst jest tylko w pamięci. Dlatego wyjątku z close() nie wolno pomijać.'),
    80: Q('B', 'Jaki nawyk chroni przed zgubieniem końca pliku?', ['flush() po każdym znaku', 'Otwieranie w try ( ... )', 'Duży bufor', 'Czekanie sekundę na końcu'], 'Zamknie plik także po wyjątku. flush() po każdym znaku zabrałby cały zysk z bufora.'),
    81: Q('D', 'BufferedReader dziedziczy po Reader. Co z tego masz?', ['Umie też pisać', 'Działa bez pliku i bez innego Reader', 'Nie trzeba go zamykać', 'Podasz go wszędzie, gdzie chcą Reader'], 'Metoda z parametrem Reader nie musi wiedzieć, że pod spodem jest bufor.'),
    82: Q('D', 'Plik .png czytasz przez readLine(). Co dostaniesz?', ['Kolory punktów', 'Nazwę pliku', 'Zawsze null', 'Bezużyteczne znaki'], 'Bajty obrazka nie są literami ani wierszami.'),
    83: Q('B', 'Jak nazywa się nakładka z buforem dla bajtów?', ['BufferedByteReader', 'BufferedInputStream', 'ByteArrayInputStream', 'InputStreamReader'], 'Do zapisu jest BufferedOutputStream. Nie mają readLine(), bo bajty nie znają wierszy.'),
    84: Q('C', 'O czym nie musisz już myśleć dzięki readLine()?', ['O zamknięciu pliku', 'O kodowaniu', 'O \\n, \\r\\n i ostatnim wierszu bez końca', 'O nazwie pliku'], 'Tyle przypadków łatwo pomylić, gdy składa się wiersze samemu.'),
    85: Q('D', 'Plik ma 50 wierszy i potrzebujesz ich jako listy. Co jest najkrótsze?', ['Pętla z read()', 'BufferedReader i mark()', 'FileInputStream', 'Files.readAllLines(path)'], 'Otwiera, czyta i zamyka. Przy pliku na kilka gigabajtów zabrakłoby pamięci.'),
    86: Q('D', 'Files.readAllLines() działało latami, aż log urósł do 30 GB. Na co zamienić?', ['Files.readString()', 'Większą tablicę', 'Dwa razy readAllLines()', 'BufferedReader i pętlę'], 'W pamięci zostaje jeden wiersz naraz. readString() ma ten sam kłopot co lista.'),
    87: Q('A', 'Sprawdzasz szybkość na pliku z 3 wierszami. Co jest nie tak?', ['Wynik niewiele powie', 'Trzeba użyć 2 wierszy', 'Nic', 'Mały plik zawsze trwa najdłużej'], 'Czas otwarcia przykryje resztę. Utwórz plik zbliżony do prawdziwego.'),
    88: Q('B', 'Sposób A zmierzyłeś jako pierwszy, B jako drugi, i B wygrał. Czy B jest szybszy?', ['Tak, liczby nie kłamią', 'Nie wiadomo, zamień kolejność i powtórz', 'Tak, o ile różnica jest duża', 'Nie, pierwszy jest zawsze lepszy'], 'B miał plik już w pamięci systemu i rozgrzaną Javę.'),
    89: Q('C', 'Program padł w połowie nadpisywania ważnego pliku. Jak się przed tym chronić?', ['Większym buforem', 'Metodą mark()', 'Pisać do nowego pliku i na końcu podmienić', 'Pisać szybciej'], 'Stary plik zostaje cały, dopóki nowy nie jest gotowy. Podmianę zrobi Files.move().'),
    90: Q('A', 'Usuwasz nakładkę: zostaje sam FileReader. Co przestanie działać?', ['readLine() i lines()', 'read()', 'close()', 'Otwieranie pliku'], 'Te metody dokłada BufferedReader. Reszta jest w każdym Reader.'),
    91: Q('C', 'Ile razy BufferedReader sięgnie po dane, gdy tekst ma 20 tysięcy znaków?', ['20 tysięcy razy', 'Raz na wiersz', 'Około 4 razy', '8192 razy'], 'Trzy porcje po najwyżej 8192 znaki i jeszcze raz, by zobaczyć koniec.'),
    92: Q('D', 'Która metoda jest głównym powodem, by sięgać po BufferedReader?', ['close()', 'read()', 'ready()', 'readLine()'], 'Większość plików tekstowych czyta się właśnie wierszami.'),
    93: Q('B', 'Co BufferedWriter dodaje do zwykłego Writer?', ['write(String)', 'Bufor i newLine()', 'close()', 'readLine()'], 'write() i close() ma każdy Writer, a readLine() służy do czytania.'),
    94: Q('D', 'Masz Path. Który zapis otworzy plik z buforem najkrócej?', ['new BufferedReader(path)', 'new BufferedReader(new FileReader(path))', 'path.newReader()', 'Files.newBufferedReader(path)'], 'Pierwsze dwa się nie skompilują, bo te klasy nie znają Path.'),
    95: Q('B', 'Chcesz dopisywać na końcu pliku i mieć bufor. Jak?', ['new BufferedWriter(new FileWriter(f), true)', 'new BufferedWriter(new FileWriter(f, true))', 'new BufferedWriter(f, true)', 'append(new FileWriter(f))'], 'O dopisywaniu decyduje FileWriter, bo to on otwiera plik.'),
    96: Q('B', 'Metoda przyjmuje Reader i czyta przez read() po znaku. Jak dodać jej bufor bez zmiany w środku?', ['Nie da się', 'Podać jej BufferedReader', 'Wywołać flush()', 'Podać jej BufferedWriter'], 'Nakładka też jest typu Reader, więc metoda niczego nie zauważy.'),
    97: Q('D', 'Który zestaw jest dobry na start przy pliku tekstowym?', ['FileReader i rzutowanie znaków', 'FileInputStream i readLine()', 'BufferedWriter bez close()', 'BufferedReader w try ( ... ) i readLine()'], 'Masz wiersze, bufor i pewne zamknięcie.'),
    98: Q('C', 'Plik muzyczny trzeba skopiować z buforem. Którą parę wybrać?', ['BufferedReader i BufferedWriter', 'FileReader i FileWriter', 'BufferedInputStream i BufferedOutputStream', 'StringReader i StringWriter'], 'Muzyka to bajty. Klasy Reader i Writer próbowałyby zrobić z nich litery.'),
    99: Q('D', 'Liczysz wiersze w pliku. Czego nie potrzebujesz?', ['BufferedReader', 'Pętli lub lines()', 'Zamknięcia pliku', 'BufferedWriter'], 'Nic nie zapisujesz. Wystarczy odczyt i licznik.'),
    100: Q('B', 'Wiersz ma 200 tysięcy znaków, bufor 8192. Co odda readLine()?', ['Pierwsze 8192 znaki', 'Cały wiersz', 'null', 'Wyjątek'], 'Dobierze tyle porcji, ile trzeba. Uważaj tylko na plik bez żadnego końca wiersza, bo cały trafi do pamięci.'),
  },
  grafiki: [
    { plik: 'q-null', pytania: [23, 24, 32, 33, 34, 37], svg: ['warstwy', { title: 'Co odda readLine()?',
      alt: 'Zwykły wiersz daje tekst bez znaku końca, pusty wiersz pusty napis, koniec pliku null, pusty plik od razu null.',
      rows: [{ name: 'zwykły wiersz', desc: 'bez znaku końca', tag: '"ala"', tone: 'ok' }, { name: 'pusty wiersz', desc: 'jest, ale nic w nim nie ma', tag: '""', tone: 'host' }, { name: 'koniec pliku', desc: 'nie ma więcej wierszy', tag: 'null', tone: 'no' }, { name: 'pusty plik', desc: 'od razu koniec', tag: 'null', tone: 'no' }], note: 'null.length() rzuci wyjątek, "".length() da 0.' }] },
    { plik: 'q-zapas', pytania: [27, 28, 35, 91], svg: ['warstwy', { title: 'Tekst „a, b, c” po jednym readLine()',
      alt: 'Program dostał wiersz a. W buforze czekają b i c. W środku nie ma już nic, więc read na nim daje -1.',
      rows: [{ name: 'program', desc: 'dostał z readLine()', tag: 'a', tone: 'ok' }, { name: 'BufferedReader', desc: 'czeka w buforze', tag: 'b, c', tone: 'host' }, { name: 'Reader w środku', desc: 'wszystko już oddał', tag: 'read(): -1', tone: 'no' }], note: 'Dlatego czytaj tylko przez BufferedReader.' }] },
    { plik: 'q-gubi', pytania: [13, 19, 71, 72, 73, 77], svg: ['przeplyw', { title: 'Zapis 20 tysięcy znaków bez close()',
      alt: 'Pierwsza i druga porcja po 8192 znaki idą dalej, ostatnie 3616 znaków zostaje w buforze i ginie.',
      steps: [{ code: '8192', lines: ['pełny bufor', 'idzie dalej'], tone: 'ok' }, { code: '8192', lines: ['pełny bufor', 'idzie dalej'], tone: 'ok' }, { code: '3616', lines: ['niepełny,', 'czeka i ginie'], tone: 'no' }],
      note: 'close() albo flush() wysłałoby także ostatnią część.' }] },
    { plik: 'q-koniec-wiersza', pytania: [11, 12, 16, 29, 74, 75], svg: ['warstwy', { title: 'Jak kończy się wiersz?',
      alt: 'newLine na Windows daje r n, na Linuksie n. Ręczne n jest wszędzie takie samo. readLine rozumie wszystkie.',
      rows: [{ name: 'newLine(), Windows', desc: 'dwa znaki', tag: '\\r\\n', tone: 'host' }, { name: 'newLine(), Linux', desc: 'jeden znak', tag: '\\n', tone: 'net' }, { name: 'write("\\n")', desc: 'wszędzie tak samo', tag: '\\n', tone: 'net' }, { name: 'readLine()', desc: 'usuwa każde z nich', tag: 'sam tekst', tone: 'ok' }], note: 'Różnica wychodzi dopiero, gdy porównujesz całe pliki.' }] },
    { plik: 'q-warstwy', pytania: [2, 6, 14, 56, 62, 63], svg: ['przeplyw', { title: 'Czytanie wierszy z sieci lub pliku',
      alt: 'InputStream daje bajty, InputStreamReader zamienia je na znaki, BufferedReader składa wiersze.',
      steps: [{ code: 'InputStream', lines: ['daje', 'bajty'], tone: 'net' }, { code: 'InputStreamReader', lines: ['zamienia', 'na znaki'], tone: 'host' }, { code: 'BufferedReader', lines: ['składa', 'wiersze'], tone: 'ok' }],
      note: 'Kodowanie ustawiasz w środkowej części. FileReader ma ją już w sobie.' }] },
    { plik: 'q-petla', pytania: [25, 40, 50], svg: ['warstwy', { title: 'Plik: 1, 2, 3, 4. Co wypisze pętla?',
      alt: 'readLine w warunku i drugi raz w środku wypisuje 2 i 4. Jedno readLine zapisane do zmiennej wypisuje wszystko.',
      rows: [{ name: 'dwa razy readLine()', desc: 'w warunku i w środku', tag: '2 4', tone: 'no' }, { name: 'raz, do zmiennej', desc: '(w = r.readLine()) != null', tag: '1 2 3 4', tone: 'ok' }], note: 'Każde readLine() zabiera wiersz na zawsze.' }] },
    { plik: 'q-duzy', pytania: [42, 43, 85, 86], svg: ['warstwy', { title: 'Plik 30 GB, komputer 16 GB',
      alt: 'readAllLines i readString potrzebują całego pliku w pamięci. BufferedReader trzyma jeden wiersz i bufor.',
      rows: [{ name: 'readAllLines()', desc: 'lista wszystkich wierszy', tag: 'brak pamięci', tone: 'no' }, { name: 'readString()', desc: 'jeden wielki napis', tag: 'wyjątek', tone: 'no' }, { name: 'BufferedReader', desc: 'jeden wiersz i bufor', tag: 'działa', tone: 'ok' }], note: 'Małe pliki wygodniej czytać w całości.' }] },
  ],
};
