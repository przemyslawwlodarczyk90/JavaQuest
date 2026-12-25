// 04/06 PrintWriter i PrintStream
const M = (klasy, main) => 'import java.io.*;\nimport java.util.*;\n\n' + (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => n.map(x => `import java.${x};\n`).join('') + '\n';
const PW = ['io.FileWriter', 'io.IOException', 'io.PrintWriter'];
const PS = ['io.IOException', 'io.PrintStream'];
const FP = ['nio.file.Files', 'nio.file.Path'];
const NPW = (f, a = '') => `new PrintWriter(new FileWriter(${f}.toFile())${a})`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: '`System.out.println()` piszesz od pierwszej lekcji. `PrintWriter` daje te same metody dla plików: `println()`, `print()` i `printf()`. Dowiesz się, czym jest `System.out`, jak przechwycić wydruk programu i czemu `PrintWriter` może po cichu zgubić dane.' },
    { naglowek: 'Czym są PrintWriter/PrintStream — i czym NIE są', nowyNaglowek: 'println() dla każdego miejsca', tekst: '`PrintWriter` i `PrintStream` zamieniają liczby, daty i inne obiekty na tekst i wysyłają go dalej: do pliku, na ekran albo do sieci.\n\n`PrintWriter` nakładasz zwykle na `Writer`, a `PrintStream` na strumień bajtów. `System.out` to właśnie zwykły obiekt `PrintStream`. Do nowych plików tekstowych wybieraj `PrintWriter`.' },
    { naglowek: 'PrintWriter jako sekretarka formatująca notatki', nowyNaglowek: 'Drukarka z szablonem', tekst: '`FileWriter` jest jak kartka i długopis: zapisujesz gotowe słowa. `PrintWriter` przypomina drukarkę etykiet. Podajesz nazwę i cenę, a ona wstawia je w szablon, wyrównuje i zaokrągla.' },
    { naglowek: 'System.out to zwykły PrintStream', nowyNaglowek: 'Czym jest System.out', tekst: 'Program dostaje na start dwa gotowe obiekty:', kod: `System.out   PrintStream   zwykły wydruk
System.err   PrintStream   błędy

PrintStream moj = new PrintStream("log.txt"); // ta sama klasa, inny cel
moj.println("start");` },
    { naglowek: 'Najprostszy zapis do pliku przez PrintWriter', nowyNaglowek: 'Zapis do pliku', tekst: 'Metody znasz z ekranu, zmienia się tylko cel. `%n` w `printf()` oznacza nowy wiersz.', kod: `try (PrintWriter out = new PrintWriter(new FileWriter("raport.txt"))) {
    out.println("Zakupy");
    out.printf(Locale.US, "%-10s %8.2f%n", "chleb", 5.5);
    out.printf(Locale.US, "%-10s %8.2f%n", "ser", 24.99);
}
// Zakupy
// chleb          5.50
// ser           24.99`, grafika: { plik: 'printf', svg: ['warstwy', {
      title: 'Co znaczą znaki w printf()?',
      alt: 'Procent d to liczba całkowita, procent .2f dwie cyfry po przecinku, procent -8s napis do lewej na ośmiu znakach, procent n nowy wiersz.',
      rows: [{ name: '%d', desc: 'liczba całkowita: 42', tag: '42', tone: 'ok' }, { name: '%.2f', desc: 'dwie cyfry po przecinku: 2.5', tag: '2.50', tone: 'ok' }, { name: '%6d', desc: 'sześć znaków, do prawej: 42', tag: '|\u00a0\u00a0\u00a0\u00a042|', tone: 'host' }, { name: '%-6s', desc: 'sześć znaków, do lewej: ser', tag: '|ser\u00a0\u00a0\u00a0|', tone: 'host' }, { name: '%n', desc: 'nowy wiersz', tag: 'enter', tone: 'net' }],
      note: 'Kreski | pokazują, gdzie zaczyna się i kończy pole.' }] } },
    { naglowek: 'Praktyczny przypadek: przekierowanie System.out do pliku', nowyNaglowek: 'Praktyka: przechwycenie wydruku', tekst: '`System.setOut()` podmienia cel wszystkich `System.out.println()`. Tak można sprawdzić w teście, co wypisała metoda.', kod: `PrintStream ekran = System.out;
ByteArrayOutputStream pamiec = new ByteArrayOutputStream();
try {
    System.setOut(new PrintStream(pamiec, true));
    System.out.println("tego nie widać");
} finally {
    System.setOut(ekran); // zawsze przywróć
}
System.out.println("przechwycono: " + pamiec);` },
    { naglowek: 'Co dzieje się przy autoFlush=true', nowyNaglowek: 'Kiedy tekst trafia do pliku?', tekst: '1. `println("a")` wkłada tekst do bufora.\n2. Bez dodatkowego ustawienia czeka on tam do `flush()`, `close()` albo pełnego bufora.\n3. Drugi argument `true`, zwany autoFlush, każe wysyłać tekst po każdym `println()`, `printf()` i `format()`.\n4. Samo `print()` w `PrintWriter` nadal czeka, nawet gdy ma na końcu `\\n`.\n5. `System.out` pokazuje tekst od razu, także po `print()`.', grafika: { plik: 'autoflush', svg: ['warstwy', {
      title: 'Czy tekst jest już w pliku?',
      alt: 'Bez autoFlush println czeka. Z autoFlush println i printf są od razu, a print czeka.',
      rows: [{ name: 'println()', desc: 'new PrintWriter(writer)', tag: 'czeka', tone: 'no' }, { name: 'println()', desc: 'new PrintWriter(writer, true)', tag: 'od razu', tone: 'ok' }, { name: 'printf()', desc: 'new PrintWriter(writer, true)', tag: 'od razu', tone: 'ok' }, { name: 'print()', desc: 'new PrintWriter(writer, true)', tag: 'czeka', tone: 'no' }],
      note: 'close() wysyła wszystko w każdym przypadku.' }] } },
    { naglowek: 'checkError() zamiast wyjątków', nowyNaglowek: 'Błędy są ciche', tekst: '`println()` w `PrintWriter` i `PrintStream` nie rzuca `IOException`. Gdy skończy się miejsce na dysku, program idzie dalej, jakby nic się nie stało. O błąd musisz zapytać sam: `out.checkError()` zwróci `true`. Ta metoda robi przy okazji `flush()`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Raporty tekstowe z równymi kolumnami.\n- Proste pliki `.csv`.\n- Sprawdzanie w testach, co program wypisał.\n- `printStackTrace()`, które potrafi pisać do `PrintWriter`.' },
    { naglowek: 'Pułapka: zapomnienie o przywróceniu System.out po przekierowaniu', nowyNaglowek: 'Pułapka: ekran, który zamilkł', tekst: '`System.setOut()` działa na cały program, a nie na jedną metodę. Gdy go nie cofniesz, wszystkie późniejsze komunikaty trafią do pliku albo znikną.' },
    { naglowek: 'Przekierowanie bez gwarantowanego przywrócenia', nowyNaglowek: 'Przywracanie, które można ominąć', tekst: 'Gdy metoda rzuci wyjątek, ostatnia linia się nie wykona.', kod: `PrintStream ekran = System.out;
System.setOut(new PrintStream("log.txt"));
policz();              // tu leci wyjątek
System.setOut(ekran);  // tego już nie będzie` },
    { naglowek: 'Naprawa: przywrócenie w bloku finally', nowyNaglowek: 'Naprawa: finally', tekst: '`finally` wykona się także po wyjątku, a nawiasy `try` zamkną plik.', kod: `PrintStream ekran = System.out;
try (PrintStream plik = new PrintStream("log.txt")) {
    System.setOut(plik);
    policz();
} finally {
    System.setOut(ekran);
}` },
    { naglowek: 'Kiedy PrintWriter, a kiedy zwykły FileWriter', nowyNaglowek: 'Kiedy PrintWriter?', tekst: '- Raport, liczby w kolumnach, dużo wierszy: `PrintWriter`.\n- Dane, których nie wolno zgubić: `BufferedWriter`, bo rzuca wyjątek.\n- Jeden gotowy napis: `Files.writeString()`.\n- Logi w dużej aplikacji: biblioteka do logowania.' },
    { naglowek: 'Katalog metod: PrintWriter i PrintStream', nowyNaglowek: 'Najważniejsze metody', tekst: '- `print(x)`: bez nowego wiersza,\n- `println(x)`: z nowym wierszem,\n- `printf(wzór, wartości)`: tekst według wzoru; `format()` robi to samo,\n- `flush()`: wyślij to, co czeka,\n- `checkError()`: czy był błąd,\n- `close()`: wyślij resztę i zamknij.\n\nDo pliku wystarczy też `new PrintWriter("a.txt")`. Dopisywanie włączasz w środku: `new PrintWriter(new FileWriter("a.txt", true))`.\n\nZnak dziesiętny zależy od kraju ustawionego w systemie. Po polsku wyjdzie `2,50`, z `Locale.US` będzie `2.50`.', kod: `StringWriter pamiec = new StringWriter();
PrintWriter out = new PrintWriter(pamiec);
out.printf(Locale.US, "%.1f", 2.5);
out.print(true);
System.out.println(pamiec); // 2.5true` },
    { naglowek: 'Podsumowanie', tekst: '`PrintWriter` daje `println()` i `printf()` dla plików. Zamykaj go, bo tekst czeka w buforze. O błędy pytaj przez `checkError()`, bo wyjątku nie będzie. `System.out` to `PrintStream`, który można podmienić, ale trzeba go przywrócić w `finally`.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Zapisz do pliku trzy wiersze: tekst, liczbę 42 i wartość true, używając println(). Odczytaj plik i wypisz.', hint: 'println() przyjmie każdy typ, bez zamiany na String.', solution: imp(...PW, ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    try (PrintWriter out = ${NPW('file')}) {
        out.println("wynik");
        out.println(42);
        out.println(true);
    }
    System.out.println(Files.readAllLines(file)); // [wynik, 42, true]
    Files.delete(file);
}` },
    2: { prompt: 'Zapisz „imię: Jan, wiek: 25” w jednym wierszu dwoma wywołaniami, a potem te same dane w dwóch wierszach. Ile wierszy ma plik?', hint: 'print() nie kończy wiersza, println() kończy.', solution: imp(...PW, ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    try (PrintWriter out = ${NPW('file')}) {
        out.print("imię: Jan, ");
        out.println("wiek: 25");
        out.println("imię: Jan");
        out.println("wiek: 25");
    }
    System.out.print(Files.readString(file));
    System.out.println(Files.readAllLines(file).size()); // 3
    Files.delete(file);
}` },
    3: { prompt: 'Zapisz przez printf() „Jan ma 25 lat i 180.50 cm wzrostu.” z wartości "Jan", 25 i 180.5. Zapisz też wersję z polskim przecinkiem.', hint: 'Kraj podaj jako pierwszy argument: Locale.US albo Locale.of("pl").', solution: imp(...PW, ...FP, 'util.Locale') + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    try (PrintWriter out = ${NPW('file')}) {
        String pattern = "%s ma %d lat i %.2f cm wzrostu.%n";
        out.printf(Locale.US, pattern, "Jan", 25, 180.5);
        out.printf(Locale.of("pl"), pattern, "Jan", 25, 180.5);
    }
    System.out.print(Files.readString(file)); // 180.50, a w drugim wierszu 180,50
    Files.delete(file);
}` },
    4: { prompt: 'Zapisz tabelkę trzech produktów: nazwa do lewej na 12 znakach, cena do prawej na 8 znakach z dwiema cyframi po przecinku. Sprawdź, czy wszystkie wiersze mają tę samą długość.', hint: 'Wzór: "%-12s%8.2f%n". Wiersz ma wtedy 20 znaków.', solution: imp(...PW, ...FP, 'util.Locale') + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    String[] names = {"Mysz", "Klawiatura", "Monitor"};
    double[] prices = {49.99, 149.99, 899};
    try (PrintWriter out = ${NPW('file')}) {
        for (int i = 0; i < names.length; i++) {
            out.format(Locale.US, "%-12s%8.2f%n", names[i], prices[i]);
        }
    }
    System.out.print(Files.readString(file));
    System.out.println(Files.readAllLines(file).stream().allMatch(l -> l.length() == 20)); // true
    Files.delete(file);
}` },
    5: { prompt: 'Zapisz System.out do zmiennej typu PrintStream i użyj jej. Potem wyślij jeden komunikat do System.err. Uruchom program tak, by zapisać do pliku sam zwykły wydruk.', hint: 'W terminalu: java Main > wynik.txt. Znak > dotyczy tylko System.out.', solution: `import java.io.PrintStream;

public static void main(String[] args) {
    PrintStream screen = System.out;
    screen.println("wynik: 42");
    System.err.println("to jest komunikat o błędzie");
    System.out.println(screen == System.out); // true
    // java Main > wynik.txt: w pliku jest wynik, a błąd nadal widać na ekranie
}` },
    6: { prompt: 'Zapisz „Zażółć gęślą jaźń” w UTF-8. Odczytaj raz w UTF-8, a raz w ISO-8859-2 i porównaj.', hint: 'new FileWriter(plik, StandardCharsets.UTF_8). Do odczytu: Files.readString(plik, kodowanie).', solution: imp(...PW, 'nio.charset.Charset', 'nio.charset.StandardCharsets', ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    String text = "Zażółć gęślą jaźń";
    try (PrintWriter out = new PrintWriter(new FileWriter(file.toFile(), StandardCharsets.UTF_8))) {
        out.print(text);
    }
    System.out.println(Files.readString(file, StandardCharsets.UTF_8).equals(text)); // true
    System.out.println(Files.readString(file, Charset.forName("ISO-8859-2")).equals(text)); // false
    Files.delete(file);
}` },
    7: { prompt: 'Zapisz po jednym wierszu trzema sposobami: PrintWriter z nazwą pliku, z FileOutputStream i z FileWriter w trybie dopisywania. Wszystkie do tego samego pliku. Co zostanie?', hint: 'Dwa pierwsze zaczynają plik od nowa.', solution: imp('io.FileOutputStream', ...PW, ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    try (PrintWriter out = new PrintWriter(file.toString())) {
        out.println("pierwszy");
    }
    try (PrintWriter out = new PrintWriter(new FileOutputStream(file.toFile()))) {
        out.println("drugi"); // plik zaczyna się od nowa
    }
    try (PrintWriter out = new PrintWriter(new FileWriter(file.toFile(), true))) {
        out.println("trzeci");
    }
    System.out.println(Files.readAllLines(file)); // [drugi, trzeci]
    Files.delete(file);
}` },
    8: { prompt: 'Utwórz PrintWriter z autoFlush. Sprawdź rozmiar pliku po print("a\\n"), po printf("b") i po println("c").', hint: 'Samo print() czeka w buforze, nawet z enterem na końcu.', solution: imp(...PW, ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    try (PrintWriter out = ${NPW('file', ', true')}) {
        out.print("a\\n");
        System.out.println(Files.size(file)); // 0
        out.printf("b");
        System.out.println(Files.size(file)); // 3
        out.println("c");
        System.out.println(Files.size(file)); // Windows 6, Linux 5
    }
    Files.delete(file);
}` },
    9: { prompt: 'Sprawdź checkError() po udanym zapisie, a potem po zapisie do zamkniętego PrintWriter. Czy poleciał wyjątek?', hint: 'Po close() println() nic nie robi, tylko zapamiętuje błąd.', solution: imp(...PW, ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    PrintWriter out = ${NPW('file')};
    out.println("jest");
    System.out.println(out.checkError()); // false
    out.close();
    out.println("nie ma");                // bez wyjątku
    System.out.println(out.checkError()); // true
    System.out.println(Files.readAllLines(file)); // [jest]
    Files.delete(file);
}` },
    10: { prompt: 'Zapisz trzy wiersze przez printf() z %n. Policz wiersze. Potem zapisz „100%” i sprawdź, co się dzieje bez podwojenia znaku %.', hint: 'Znak % zapisuje się jako %%. Samo "100%" rzuca wyjątek.', solution: imp(...PW, ...FP, 'util.IllegalFormatException') + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    try (PrintWriter out = ${NPW('file')}) {
        for (char c = 'A'; c <= 'C'; c++) out.printf("wiersz %c%n", c);
        out.printf("%d%%%n", 100);
        try {
            out.printf("100%");
        } catch (IllegalFormatException e) {
            System.out.println(e.getClass().getSimpleName()); // UnknownFormatConversionException
        }
    }
    System.out.println(Files.readAllLines(file)); // [wiersz A, wiersz B, wiersz C, 100%]
    Files.delete(file);
}` },
    11: { prompt: 'Zapisz ten sam wiersz do dwóch plików: przez PrintWriter bez autoFlush i z autoFlush. Porównaj rozmiary przed zamknięciem i po nim.', hint: 'Bez autoFlush przed close() będzie 0.', solution: imp(...PW, ...FP) + `public static void main(String[] args) throws IOException {
    Path a = Files.createTempFile("a", ".txt"), b = Files.createTempFile("b", ".txt");
    try (PrintWriter lazy = ${NPW('a')};
         PrintWriter eager = ${NPW('b', ', true')}) {
        lazy.println("test");
        eager.println("test");
        System.out.println(Files.size(a) + " " + (Files.size(b) > 0)); // 0 true
    }
    System.out.println(Files.size(a) == Files.size(b)); // true
    Files.delete(a);
    Files.delete(b);
}` },
    12: { prompt: 'Przekieruj System.out do pliku, wypisz dwa wiersze i przywróć ekran w finally. Pokaż zawartość pliku.', hint: 'Zapamiętaj stary System.out przed podmianą.', solution: imp(...PS, ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    PrintStream screen = System.out;
    try (PrintStream out = new PrintStream(file.toFile())) {
        System.setOut(out);
        System.out.println("do pliku");
        System.out.println("też do pliku");
    } finally {
        System.setOut(screen);
    }
    System.out.println("znowu ekran: " + Files.readAllLines(file)); // [do pliku, też do pliku]
    Files.delete(file);
}` },
    13: { prompt: 'Napisz capture(Runnable), która zwraca tekst wypisany przez podany kod. Użyj pamięci zamiast pliku. Po wyjątku ekran też ma wrócić.', hint: 'ByteArrayOutputStream i PrintStream. Przywracanie w finally.', solution: imp('io.ByteArrayOutputStream', 'io.PrintStream') + `static String capture(Runnable action) {
    PrintStream screen = System.out;
    ByteArrayOutputStream memory = new ByteArrayOutputStream();
    try (PrintStream out = new PrintStream(memory)) {
        System.setOut(out);
        action.run();
    } finally {
        System.setOut(screen);
    }
    return memory.toString();
}

public static void main(String[] args) {
    String text = capture(() -> {
        System.out.println("pierwszy");
        System.out.println("drugi");
    });
    System.out.println(text.lines().toList()); // [pierwszy, drugi]
    try {
        capture(() -> { throw new IllegalStateException("awaria"); });
    } catch (IllegalStateException e) {
        System.out.println("ekran działa: " + e.getMessage());
    }
}` },
    14: { prompt: 'Napisz log(plik, wiadomość), która dopisuje wiersz z datą i godziną. Wywołaj ją trzy razy.', hint: 'LocalDateTime.now() i DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss").', solution: imp(...PW, ...FP, 'time.LocalDateTime', 'time.format.DateTimeFormatter') + `static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

static void log(Path file, String message) throws IOException {
    try (PrintWriter out = new PrintWriter(new FileWriter(file.toFile(), true))) {
        out.println(LocalDateTime.now().format(TIME) + " " + message);
    }
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("log", ".txt");
    log(file, "start");
    log(file, "zapis");
    log(file, "koniec");
    System.out.print(Files.readString(file));
    System.out.println(Files.readAllLines(file).size()); // 3
    Files.delete(file);
}` },
    15: { prompt: 'Zapisz „5 + 10 + 15 = 30” raz przez FileWriter i sklejanie, a raz przez printf(). Porównaj wiersze obu plików.', hint: 'Porównaj readAllLines(), bo znak końca wiersza może się różnić.', solution: imp(...PW, ...FP) + `public static void main(String[] args) throws IOException {
    Path first = Files.createTempFile("a", ".txt"), second = Files.createTempFile("b", ".txt");
    int a = 5, b = 10, c = 15;
    try (FileWriter out = new FileWriter(first.toFile())) {
        out.write(a + " + " + b + " + " + c + " = " + (a + b + c) + "\\n");
    }
    try (PrintWriter out = ${NPW('second')}) {
        out.printf("%d + %d + %d = %d%n", a, b, c, a + b + c);
    }
    System.out.print(Files.readString(second)); // 5 + 10 + 15 = 30
    System.out.println(Files.readAllLines(first).equals(Files.readAllLines(second))); // true
    Files.delete(first);
    Files.delete(second);
}` },
    16: { prompt: 'Zapisz raport sprzedaży pięciu produktów: nazwa, liczba, cena, wartość. Dodaj nagłówek i sumę w ostatnim wierszu.', hint: 'Nagłówek i wiersze powinny mieć te same szerokości pól.', solution: imp(...PW, ...FP, 'util.List', 'util.Locale') + `record Sale(String name, int count, double price) {
    double value() { return count * price; }
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("raport", ".txt");
    List<Sale> sales = List.of(new Sale("Mysz", 10, 49.99), new Sale("Klawiatura", 5, 149.99),
        new Sale("Monitor", 3, 899), new Sale("Kamera", 2, 199), new Sale("Słuchawki", 8, 299));
    try (PrintWriter out = ${NPW('file')}) {
        out.printf("%-12s%7s%10s%11s%n", "Produkt", "Liczba", "Cena", "Wartość");
        double total = 0;
        for (Sale s : sales) {
            out.printf(Locale.US, "%-12s%7d%10.2f%11.2f%n", s.name(), s.count(), s.price(), s.value());
            total += s.value();
        }
        out.printf(Locale.US, "%-29s%11.2f%n", "Razem", total); // 6736.85
    }
    System.out.print(Files.readString(file));
    Files.delete(file);
}` },
    17: { prompt: 'Napisz report(PrintStream), która wypisuje dwa wiersze tam, gdzie jej każesz. Wywołaj ją dla ekranu i dla pliku, bez System.setOut().', hint: 'Metoda używa parametru, a nie System.out.', solution: imp(...PS, ...FP) + `static void report(PrintStream out) {
    out.println("zamówień: 12");
    out.println("zwrotów: 1");
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    report(System.out);
    try (PrintStream out = new PrintStream(file.toFile())) {
        report(out);
    }
    System.out.println(Files.readAllLines(file)); // [zamówień: 12, zwrotów: 1]
    Files.delete(file);
}` },
    18: { prompt: 'Przekieruj tylko System.err do pliku. Wypisz dwa błędy i jeden zwykły komunikat. Sprawdź, co jest w pliku.', hint: 'System.setErr() nie zmienia System.out.', solution: imp(...PS, ...FP) + `public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("errors", ".txt");
    PrintStream original = System.err;
    try (PrintStream out = new PrintStream(file.toFile())) {
        System.setErr(out);
        System.err.println("błąd 1");
        System.out.println("to widać na ekranie");
        System.err.println("błąd 2");
    } finally {
        System.setErr(original);
    }
    System.out.println(Files.readAllLines(file)); // [błąd 1, błąd 2]
    Files.delete(file);
}` },
    19: { prompt: 'Zapisz 1234567.891 z podziałem na tysiące i bez niego. Zrób to dla Locale.US i dla polskiego.', hint: '%,.2f dodaje podział. Po polsku rozdziela twarda spacja, a nie zwykła.', solution: imp('util.Locale') + `public static void main(String[] args) {
    double number = 1234567.891;
    for (Locale locale : new Locale[]{Locale.US, Locale.of("pl")}) {
        System.out.printf(locale, "%.2f%n", number);  // 1234567.89 i 1234567,89
        System.out.printf(locale, "%,.2f%n", number); // 1,234,567.89 i 1 234 567,89
    }
    String polish = String.format(Locale.of("pl"), "%,d", 1000);
    System.out.println(polish.contains(" "));      // false
    System.out.println(polish.contains("\\u00a0")); // true, to twarda spacja
}` },
    20: { prompt: 'Utwórz enum Level (DEBUG, INFO, WARN, ERROR) i metodę log(), która zapisuje tylko wpisy od podanego poziomu w górę. Sprawdź dla WARN.', hint: 'Wartości enum porównuje compareTo(), według kolejności w kodzie.', solution: imp('io.PrintWriter', 'io.StringWriter') + `enum Level { DEBUG, INFO, WARN, ERROR }

static void log(PrintWriter out, Level minimum, Level level, String message) {
    if (level.compareTo(minimum) >= 0) out.printf("[%s] %s%n", level, message);
}

public static void main(String[] args) {
    StringWriter memory = new StringWriter();
    try (PrintWriter out = new PrintWriter(memory)) {
        log(out, Level.WARN, Level.INFO, "start");
        log(out, Level.WARN, Level.DEBUG, "x = 5");
        log(out, Level.WARN, Level.WARN, "wolna odpowiedź");
        log(out, Level.WARN, Level.ERROR, "brak połączenia");
    }
    System.out.print(memory); // tylko WARN i ERROR
}` },
    21: { prompt: 'Zapisz pracowników do CSV z nagłówkiem. Kwoty mają mieć kropkę na każdym komputerze. Odczytaj plik i wypisz jako równą tabelkę.', hint: 'Z polskim przecinkiem 6500,00 rozpadłoby się na dwa pola. Podaj Locale.US.', solution: imp(...PW, ...FP, 'util.List', 'util.Locale') + `record Employee(String name, String department, double salary) { }

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("pracownicy", ".csv");
    List<Employee> employees = List.of(new Employee("Ala", "IT", 6500),
        new Employee("Bartek", "HR", 5200.5), new Employee("Celina", "IT", 7000));
    try (PrintWriter out = ${NPW('file')}) {
        out.println("imię,dział,pensja");
        for (Employee e : employees) {
            out.printf(Locale.US, "%s,%s,%.2f%n", e.name(), e.department(), e.salary());
        }
    }
    for (String line : Files.readAllLines(file)) {
        String[] parts = line.split(",");
        System.out.printf("%-8s%-7s%9s%n", parts[0], parts[1], parts[2]);
    }
    Files.delete(file);
}` },
    22: { prompt: 'Napisz klasę TeeLogger, która każdą wiadomość wypisuje na ekran i do pliku. Plik ma być otwarty raz i zamykany przez try ( ... ).', hint: 'Klasa niech implementuje AutoCloseable. W close() zamknij tylko plik, nie ekran.', solution: imp(...PW, ...FP) + `static class TeeLogger implements AutoCloseable {
    private final PrintWriter file;

    TeeLogger(Path path) throws IOException {
        file = new PrintWriter(new FileWriter(path.toFile(), true), true);
    }

    void log(String message) {
        System.out.println(message);
        file.println(message);
    }

    @Override
    public void close() {
        file.close();
    }
}

public static void main(String[] args) throws IOException {
    Path path = Files.createTempFile("log", ".txt");
    try (TeeLogger logger = new TeeLogger(path)) {
        logger.log("start");
        logger.log("koniec");
    }
    System.out.println(Files.readAllLines(path)); // [start, koniec]
    Files.delete(path);
}` },
    23: { prompt: 'Napisz check(kod, oczekiwane), która przechwytuje wydruk i wypisuje „OK” albo „ŹLE” z tym, co naprawdę wypisano. Sprawdź oba przypadki.', hint: 'println() na Windows dodaje \\r\\n, więc porównaj listy wierszy.', solution: imp('io.ByteArrayOutputStream', 'io.PrintStream', 'util.List') + `static void check(Runnable code, String... expected) {
    PrintStream screen = System.out;
    ByteArrayOutputStream memory = new ByteArrayOutputStream();
    try (PrintStream out = new PrintStream(memory)) {
        System.setOut(out);
        code.run();
    } finally {
        System.setOut(screen);
    }
    List<String> actual = memory.toString().lines().toList();
    System.out.println(actual.equals(List.of(expected)) ? "OK" : "ŹLE, wypisano: " + actual);
}

public static void main(String[] args) {
    check(() -> System.out.println("cześć"), "cześć");  // OK
    check(() -> System.out.println("cześć"), "witaj"); // ŹLE, wypisano: [cześć]
}` },
    24: { prompt: 'Dopisuj wiersze do app.log. Gdy plik przekroczy 200 bajtów, zmień jego nazwę na app.log.old i zacznij nowy. Wypisz, przed którym wpisem to nastąpiło.', hint: 'Files.move(..., REPLACE_EXISTING). Zamknij plik przed zmianą nazwy.', solution: imp(...PW, ...FP, 'nio.file.StandardCopyOption') + `public static void main(String[] args) throws IOException {
    Path dir = Files.createTempDirectory("logi");
    Path log = dir.resolve("app.log"), old = dir.resolve("app.log.old");
    for (int i = 1; i <= 20; i++) {
        if (Files.exists(log) && Files.size(log) > 200) {
            Files.move(log, old, StandardCopyOption.REPLACE_EXISTING);
            System.out.println("nowy plik przed wpisem " + i);
        }
        try (PrintWriter out = new PrintWriter(new FileWriter(log.toFile(), true))) {
            out.println("wpis numer " + i + ", trochę tekstu");
        }
    }
    System.out.println("ostatni w starym: " + Files.readAllLines(old).getLast());
    System.out.println("pierwszy w nowym: " + Files.readAllLines(log).getFirst());
    Files.delete(log);
    Files.delete(old);
    Files.delete(dir);
}` },
    25: { prompt: 'Pokaż pasek postępu w jednym wierszu: [#####-----] 50%. Co 10 procent, z krótką przerwą.', hint: 'Znak \\r wraca na początek wiersza. "#".repeat(n) powtarza znak.', solution: `public static void main(String[] args) throws InterruptedException {
    for (int percent = 0; percent <= 100; percent += 10) {
        int done = percent / 10;
        System.out.printf("\\r[%s%s] %3d%%", "#".repeat(done), "-".repeat(10 - done), percent);
        Thread.sleep(50);
    }
    System.out.println(); // kończy wiersz
    // niektóre okna w IDE nie cofają się po \\r, wtedy uruchom w terminalu
}` },
    26: { prompt: 'Zapisz raport z trzech części: nagłówek z dzisiejszą datą, tabela cen i podsumowanie (najmniejsza, największa, średnia). Każda część to osobna metoda.', hint: 'Metody dostają PrintWriter jako parametr. Statystyki: DoubleStream.of(ceny).summaryStatistics().', solution: imp('io.PrintWriter', 'io.StringWriter', 'time.LocalDate', 'util.DoubleSummaryStatistics', 'util.Locale', 'util.stream.DoubleStream') + `static void header(PrintWriter out) {
    out.println("=== RAPORT CEN ===");
    out.println(LocalDate.now());
    out.println();
}

static void table(PrintWriter out, String[] names, double[] prices) {
    for (int i = 0; i < names.length; i++) {
        out.printf(Locale.US, "%-12s%8.2f%n", names[i], prices[i]);
    }
    out.println();
}

static void summary(PrintWriter out, double[] prices) {
    DoubleSummaryStatistics stats = DoubleStream.of(prices).summaryStatistics();
    out.printf(Locale.US, "najmniejsza %.2f%nnajwiększa %.2f%nśrednia %.2f%n",
        stats.getMin(), stats.getMax(), stats.getAverage());
}

public static void main(String[] args) {
    String[] names = {"Mysz", "Klawiatura", "Monitor", "Kamera"};
    double[] prices = {49.99, 149.99, 899, 199};
    StringWriter memory = new StringWriter(); // do pliku: new FileWriter("raport.txt")
    try (PrintWriter out = new PrintWriter(memory)) {
        header(out);
        table(out, names, prices);
        summary(out, prices); // 49.99, 899.00, 324.50
    }
    System.out.print(memory);
}` },
    27: { prompt: 'Napisz klasę SafeLogger: pisze do pliku, a po błędzie przechodzi na ekran. Błąd wywołaj, zamykając plik. Żadna wiadomość nie może zginąć.', hint: 'Po każdym println() sprawdź checkError(). Wiadomość, przy której wyszedł błąd, wypisz na ekran.', solution: imp(...PW, ...FP) + `static class SafeLogger {
    private final PrintWriter file;
    private boolean broken;

    SafeLogger(PrintWriter file) { this.file = file; }

    void log(String message) {
        if (!broken) {
            file.println(message);
            broken = file.checkError();
        }
        if (broken) System.out.println("[ekran] " + message);
    }
}

public static void main(String[] args) throws IOException {
    Path path = Files.createTempFile("log", ".txt");
    PrintWriter file = ${NPW('path')};
    SafeLogger logger = new SafeLogger(file);
    logger.log("pierwsza");
    file.close(); // udaje awarię
    logger.log("druga");  // [ekran] druga
    logger.log("trzecia"); // [ekran] trzecia
    System.out.println(Files.readAllLines(path)); // [pierwsza]
    Files.delete(path);
}` },
    28: { prompt: 'Porównaj czas zapisu 50 000 wierszy z autoFlush i bez niego. Powtórz trzy razy.', hint: 'Z autoFlush każdy wiersz to osobny zapis do systemu.', solution: imp(...PW, ...FP) + `static long write(Path file, boolean autoFlush) throws IOException {
    long start = System.nanoTime();
    try (PrintWriter out = ${NPW('file', ', autoFlush')}) {
        for (int i = 0; i < 50_000; i++) out.println("wiersz " + i);
    }
    return (System.nanoTime() - start) / 1_000_000;
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    for (int i = 0; i < 3; i++) {
        System.out.println("z autoFlush " + write(file, true) + " ms, bez " + write(file, false) + " ms");
    }
    Files.delete(file);
}` },
    29: { prompt: 'Napisz broadcast(wiadomość, PrintStream... cele), która wysyła wiadomość wszędzie. Wywołaj dla ekranu i pliku, a potem bez żadnego celu.', hint: 'PrintStream... to dowolna liczba argumentów, także zero.', solution: imp(...PS, ...FP) + `static void broadcast(String message, PrintStream... targets) {
    for (PrintStream target : targets) target.println(message);
}

public static void main(String[] args) throws IOException {
    Path file = Files.createTempFile("zad", ".txt");
    try (PrintStream out = new PrintStream(file.toFile())) {
        broadcast("ważna wiadomość", System.out, out);
        broadcast("tej nikt nie zobaczy");
    }
    System.out.println(Files.readAllLines(file)); // [ważna wiadomość]
    Files.delete(file);
}` },
    30: { prompt: 'Przechwyć jednocześnie System.out i System.err do dwóch plików. W środku rzuć wyjątek, złap go dopiero na zewnątrz i sprawdź, że oba strumienie wróciły.', hint: 'Oba setOut i setErr przywróć w finally.', solution: imp(...PS, ...FP) + `static void captureBoth(Path outFile, Path errFile, Runnable code) throws IOException {
    PrintStream oldOut = System.out, oldErr = System.err;
    try (PrintStream out = new PrintStream(outFile.toFile());
         PrintStream err = new PrintStream(errFile.toFile())) {
        System.setOut(out);
        System.setErr(err);
        code.run();
    } finally {
        System.setOut(oldOut);
        System.setErr(oldErr);
    }
}

public static void main(String[] args) throws IOException {
    Path outFile = Files.createTempFile("out", ".txt"), errFile = Files.createTempFile("err", ".txt");
    PrintStream oldOut = System.out, oldErr = System.err;
    try {
        captureBoth(outFile, errFile, () -> {
            System.out.println("zwykły tekst");
            System.err.println("uwaga");
            throw new IllegalStateException("awaria");
        });
    } catch (IllegalStateException e) {
        System.out.println("złapano: " + e.getMessage());
    }
    System.out.println(System.out == oldOut && System.err == oldErr); // true
    System.out.println(Files.readAllLines(outFile) + " " + Files.readAllLines(errFile)); // [zwykły tekst] [uwaga]
    Files.delete(outFile);
    Files.delete(errFile);
}` },
  },
  quiz: {
    1: Q('D', 'Chcesz pisać do pliku tak wygodnie jak na ekran. Czego użyć?', ['FileReader', 'DataOutputStream', 'BufferedInputStream', 'PrintWriter'], 'Ma println(), print() i printf(), znane z System.out.'),
    2: Q('A', 'Którą klasę nałożysz na FileWriter?', ['PrintWriter', 'PrintStream', 'DataOutputStream', 'Scanner'], 'FileWriter przyjmuje znaki. PrintStream potrzebuje pod sobą strumienia bajtów.'),
    3: Q('D', 'Metoda ma parametr PrintStream. Co możesz jej podać?', ['new FileWriter("a.txt")', 'System.in', '"ekran"', 'System.out'], 'To zwykły obiekt tej klasy. Tak samo podasz System.err albo strumień do pliku.'),
    4: Q('B', 'print("a") i print("b"). Co będzie w pliku?', ['a i b w dwóch wierszach', 'ab', 'a b', 'b'], 'print() nie dodaje niczego od siebie, ani spacji, ani nowego wiersza.'),
    5: Q('A', 'Co zrobi samo out.println(), bez argumentu?', ['Zakończy wiersz', 'Zapisze null', 'Nie skompiluje się', 'Zapisze spację'], 'Po println("a") da to pusty wiersz, a po print("a") tylko przejście dalej.'),
    6: Q('B', 'Chcesz cenę z dokładnie dwiema cyframi po przecinku. Która metoda?', ['println()', 'printf()', 'write()', 'flush()'], 'println(2.5) zapisze 2.5, a printf("%.2f", 2.5) da 2,50 lub 2.50.'),
    7: Q('D', 'Które wywołanie się nie skompiluje?', ['new PrintWriter(new FileWriter("a.txt"))', 'new PrintWriter("a.txt")', 'new PrintWriter(new FileOutputStream("a.txt"))', 'new PrintWriter()'], 'Trzeba podać cel: Writer, strumień bajtów, plik albo jego nazwę.'),
    8: Q('A', 'Gdzie ustawisz UTF-8, gdy PrintWriter pisze przez FileWriter?', ['W new FileWriter(plik, UTF_8)', 'W każdym println()', 'W printf() jako %u', 'Nigdzie się nie da'], 'Na bajty zamienia dopiero FileWriter. Od Javy 18 i tak domyślnie używa UTF-8.'),
    9: Q('D', 'out.println(1000) w PrintWriter i writeInt(1000) w DataOutputStream. Co zobaczysz w Notatniku?', ['W obu 1000', 'W obu dziwne znaki', '1000 tylko w drugim', '1000 tylko w pierwszym'], 'Pierwszy zapisał cyfry, a drugi cztery bajty liczby.'),
    10: Q('A', 'Skąd zaimportujesz PrintWriter?', ['java.io', 'java.lang', 'java.util', 'java.text'], 'System jest w java.lang, więc do System.out importu nie trzeba, ale do PrintWriter tak.'),
    11: Q('C', 'new PrintWriter(writer, true). Co zmienia true?', ['Dopisuje na końcu pliku', 'Włącza wyjątki', 'Wysyła tekst po każdym println()', 'Zapisuje w UTF-8'], 'O dopisywaniu decyduje FileWriter: new FileWriter("a.txt", true).'),
    12: Q('B', 'PrintWriter ma autoFlush, wołasz print("a\\n"). Czy tekst jest już w pliku?', ['Tak, bo ma enter', 'Nie, print() czeka', 'Tak, każda metoda wysyła', 'Nie, bo plik jest pusty'], 'Od razu wysyłają tylko println(), printf() i format().'),
    13: Q('A', 'Program zapisał raport przez PrintWriter i się skończył. Plik jest pusty. Czemu?', ['Brakuje close()', 'Zabrakło %n', 'Raport był za krótki', 'println() nie działa dla plików'], 'Tekst został w buforze. Z try ( ... ) to się nie zdarzy.'),
    14: Q('C', 'Która metoda zmienia miejsce, do którego pisze System.out?', ['System.out.to()', 'System.redirect()', 'System.setOut()', 'System.out = plik'], 'Zwykłe przypisanie się nie skompiluje, bo out jest final.'),
    15: Q('C', 'Test przekierował System.out i go nie przywrócił. Co z następnymi testami?', ['Nie uruchomią się', 'Wypiszą wszystko dwa razy', 'Ich wydruk trafi w to samo miejsce', 'Nic się nie zmieni'], 'Podmiana działa na cały program, aż ktoś ją cofnie.'),
    16: Q('C', 'Gdzie umieścić System.setOut(ekran), żeby zadziałało także po wyjątku?', ['Na końcu try', 'Przed try', 'W finally', 'W catch (IOException e)'], 'catch złapałby tylko jeden rodzaj wyjątku, a finally wykona się zawsze.'),
    17: Q('B', 'Czego nie ma w FileWriter?', ['write()', 'printf()', 'close()', 'flush()'], 'Liczby trzeba by tam samemu zamienić na tekst, np. przez String.format().'),
    18: Q('C', 'Kończy się miejsce na dysku, a program woła out.println() w PrintWriter. Co się stanie?', ['Poleci IOException', 'Program się zatrzyma', 'Program pójdzie dalej', 'println() zwróci false'], 'Zapamięta tylko, że był błąd. Dowiesz się o nim, gdy zapytasz przez checkError().'),
    19: Q('D', 'Jak sprawdzić, czy raport z PrintWriter naprawdę się zapisał?', ['Złapać IOException', 'Sprawdzić wynik println()', 'Porównać out z null', 'Wywołać out.checkError()'], 'Zrób to na końcu. true oznacza, że po drodze coś się nie udało.'),
    20: Q('B', 'out.checkError() zwróciło true. Co z tekstem?', ['Na pewno jest cały', 'Część mogła zginąć', 'Zapisze się przy close()', 'Trafił na ekran'], 'Nie wiadomo, które wiersze. Zapisz raport jeszcze raz w inne miejsce.'),
    21: Q('D', 'printf("Cześć, __!%n", imie). Co wstawić dla napisu?', ['%d', '%f', '%c', '%s'], 's pochodzi od „string”. Przyjmie też każdy inny obiekt i użyje toString().'),
    22: Q('B', 'Co wypisze:', ['7 lat', 'wyjątek', '7.0 lat', '7,0 lat'], '%d przyjmuje tylko liczby całkowite. Dla double jest %f. Błąd wychodzi dopiero po uruchomieniu.', M('', 'try {\n    System.out.printf("%d lat%n", 7.0);\n} catch (IllegalFormatException e) {\n    System.out.println("wyjątek");\n}')),
    23: Q('B', 'Co wypisze:', ['3.14', '3.1', '3', '3.142'], '.1 to jedna cyfra po przecinku. Reszta jest zaokrąglona.', M('', 'System.out.printf(Locale.US, "%.1f%n", 3.14159);')),
    24: Q('D', 'printf("a") i printf("b") dały „ab”. Chcesz dwa wiersze. Co dopisać?', ['%s', '%l', '%d', '%n'], 'printf(), tak jak print(), sam nie przechodzi do nowego wiersza.'),
    25: Q('A', 'Czym %n różni się od \\n?', ['Na Windows da \\r\\n', 'Jest krótsze', 'Dodaje dwa wiersze', 'Działa tylko z liczbami'], 'Zapisuje koniec wiersza taki, jaki ma dany system. \\n jest wszędzie takie samo.'),
    26: Q('A', 'Co wypisze:', ['[ser   ]', '[   ser]', '[ser]', '[-6ser]'], 'Szóstka to szerokość, a minus dosuwa tekst do lewej.', M('', 'System.out.printf("[%-6s]%n", "ser");')),
    27: Q('A', 'Co wypisze:', ['[   2.50]', '[2.50   ]', '[2.5]', '[  2.500]'], '7 znaków razem z kropką, dwa po niej. Bez minusa liczba stoi po prawej.', M('', 'System.out.printf(Locale.US, "[%7.2f]%n", 2.5);')),
    28: Q('D', 'Chcesz wypisać 1000000 jako 1,000,000. Który wzór z Locale.US?', ['%d', '%.3d', '%7d', '%,d'], 'Przecinek we wzorze włącza podział na tysiące. Po polsku będą tam odstępy.'),
    29: Q('B', 'Czym różni się out.format() od out.printf()?', ['format() nie zapisuje', 'Niczym', 'printf() jest tylko na ekran', 'format() dodaje nowy wiersz'], 'To dwie nazwy tej samej metody. String.format() za to zwraca napis, zamiast go zapisywać.'),
    30: Q('D', 'printf("Promocja -20%") rzuca wyjątek. Czemu?', ['Minus jest zabroniony', '20 to nie napis', 'Brakuje %n', 'Znak % coś zapowiada'], 'Java czeka na literę po nim. Zwykły procent zapisz jako %%.'),
    31: Q('B', 'Co wypisze:', ['1 2 3', '1true2.5', 'wyjątek', 'true12.5'], 'print() zamieni na tekst każdy typ i niczego nie doda między wartościami.', M('', 'StringWriter pamiec = new StringWriter();\nPrintWriter out = new PrintWriter(pamiec);\nout.print(1);\nout.print(true);\nout.print(2.5);\nSystem.out.println(pamiec);')),
    32: Q('C', 'println("a"), println(), println("b"). Ile wierszy odczytasz?', ['1', '2', '3', '4'], 'Środkowy jest pusty, ale też jest wierszem.'),
    33: Q('B', 'Co wypisze:', ['65 A', 'A 65', '65 65', 'A A'], 'write(65) traktuje liczbę jak numer znaku. print(65) zapisuje cyfry 6 i 5.', M('', 'StringWriter pamiec = new StringWriter();\nPrintWriter out = new PrintWriter(pamiec);\nout.write(65);\nout.print(" ");\nout.print(65);\nSystem.out.println(pamiec);')),
    34: Q('A', 'Czym jest System.out?', ['Obiektem PrintStream', 'Metodą', 'Klasą', 'Słowem kluczowym'], 'Dlatego możesz go zapisać do zmiennej: PrintStream ekran = System.out.'),
    35: Q('C', 'Chcesz oglądać log, gdy program jeszcze pisze. Co ustawisz?', ['Większy bufor', 'print() zamiast println()', 'autoFlush na true', 'Locale.US'], 'Każdy wiersz trafi do pliku od razu. Zapłacisz za to wolniejszym zapisem.'),
    36: Q('D', 'new PrintWriter("a.txt") i jedno println("test"). Jaki rozmiar ma plik przed close()?', ['4 bajty', '6 bajtów', '8192 bajty', '0 bajtów'], 'Tekst jest dopiero w buforze. Wyśle go flush(), close() albo pełny bufor.'),
    37: Q('B', 'Wywołujesz println() po close(). Co się stanie?', ['Poleci IOException', 'Tekst zniknie bez wyjątku', 'Plik otworzy się znowu', 'Tekst trafi na ekran'], 'BufferedWriter rzuciłby w tej samej sytuacji IOException. Tu pozostaje checkError().'),
    38: Q('A', 'Co wypisze:', ['[kotek]', '[kot]', '[ko…]', 'wyjątek'], 'Liczba to najmniejsza szerokość, więc dłuższy napis nie jest ucinany. Obetnie go %.3s.', M('', 'System.out.printf("[%3s]%n", "kotek");')),
    39: Q('C', 'Co wypisze:', ['ab', 'a', 'b', 'nic'], 'Zmienna a trafia do pamięci, a po przywróceniu ekranu widać już tylko b.', M('', 'PrintStream ekran = System.out;\nSystem.setOut(new PrintStream(new ByteArrayOutputStream()));\nSystem.out.print("a");\nSystem.setOut(ekran);\nSystem.out.print("b");')),
    40: Q('C', 'printf("%.2f", 2.5) wypisuje u ciebie 2,50, a u kolegi 2.50. Czemu?', ['Kolega ma nowszą Javę', 'Jeden komputer zaokrągla', 'Macie ustawione różne kraje', 'To błąd w printf()'], 'Gdy wynik ma być wszędzie taki sam, podaj Locale.US jako pierwszy argument.'),
    41: Q('A', 'Co robi \\r wypisane w terminalu?', ['Wraca na początek wiersza', 'Przechodzi do nowego wiersza', 'Czyści ekran', 'Wypisuje literę r'], 'Następny tekst zamaże poprzedni. Tak robi się pasek postępu.'),
    42: Q('B', 'Chcesz pisać log naraz na ekran i do pliku. Co zrobić?', ['System.setOut() dwa razy', 'Wołać println() na obu', 'Nałożyć ekran na plik', 'Użyć autoFlush'], 'Najlepiej schowaj oba wywołania w jednej metodzie. Drugie setOut() zastąpi pierwsze.'),
    43: Q('A', 'Log rośnie bez końca i zapycha dysk. Co się zwykle robi?', ['Po pewnym rozmiarze zaczyna nowy plik', 'Pisze mniejszą czcionką', 'Usuwa co drugi wiersz', 'Wyłącza close()'], 'Stare pliki dostają numery, a najstarsze się usuwa.'),
    44: Q('B', 'file.renameTo(nowy) nie zadziałało, a program tego nie zauważył. Czemu?', ['Rzuca wyjątek dopiero po minucie', 'Tylko zwraca false', 'Działa tylko na katalogach', 'Wypisuje błąd do pliku'], 'Files.move() rzuca wyjątek z powodem, więc lepiej używać jego.'),
    45: Q('B', 'Log do pliku przestał działać. Co jest rozsądnym planem zapasowym?', ['Zatrzymać bez słowa', 'Pisać na ekran', 'Pomijać wiadomości', 'Usunąć plik'], 'Wiadomość o awarii jest wtedy najbardziej potrzebna. Warto też wypisać ją do System.err.'),
    46: Q('D', 'Zapisujesz 100 000 wierszy. Czemu z autoFlush trwa to dużo dłużej?', ['Wiersze są dłuższe', 'Plik zapisuje się dwa razy', 'Java sprawdza pisownię', 'Każdy wiersz to osobny zapis'], 'Bez niego wiersze zbierają się w buforze i idą większymi porcjami.'),
    47: Q('D', 'void wyslij(String s, PrintStream... cele). Ile celów możesz podać?', ['Jeden', 'Dokładnie dwa', 'Najwyżej trzy', 'Dowolnie wiele, także zero'], 'Trzy kropki oznaczają zmienną liczbę argumentów. W środku to zwykła tablica.'),
    48: Q('A', 'Przechwytujesz System.out i System.err. Co musi być w finally?', ['Przywrócenie obu', 'Przywrócenie tylko out', 'Zamknięcie System.out', 'Wypisanie wyniku'], 'setOut() i setErr() są niezależne. Łatwo zapomnieć o drugim.'),
    49: Q('B', 'Metoda tylko wypisuje na ekran. Jak ją przetestować?', ['Nie da się', 'Przechwycić System.out do pamięci', 'Zrobić zdjęcie ekranu', 'Sprawdzić, czy nie jest null'], 'ByteArrayOutputStream zbierze tekst, a ty go porównasz. Potem przywróć ekran.'),
    50: Q('D', 'Jak dostać raport jako String, bez pliku?', ['PrintWriter.toString()', 'new PrintWriter("raport")', 'System.out.toString()', 'PrintWriter na StringWriter'], 'Potem wołasz toString() na StringWriter. PrintWriter sam nie pamięta tekstu.'),
    51: Q('C', 'Dwa wątki wołają System.out.println(). Czego możesz być pewien?', ['Kolejności wierszy', 'Niczego, litery się przemieszają', 'Każdy println() da cały wiersz', 'Drugi wątek poczeka do końca'], 'Kolejność wierszy może być dowolna. A print() i osobne println() mogą się już przepleść.'),
    52: Q('D', 'System.out.print("Podaj imię: ") bez entera. Kiedy pojawi się na ekranie?', ['Po następnym println()', 'Na końcu programu', 'Po 8192 znakach', 'Od razu'], 'System.out wysyła tekst od razu. PrintWriter nałożony na plik by z tym czekał.'),
    53: Q('B', 'Czy PrintStream też nie rzuca IOException przy println()?', ['Rzuca, jak każdy strumień', 'Nie rzuca, ma checkError()', 'Rzuca, ale tylko dla plików', 'Nie rzuca, bo nie ma błędów'], 'Zachowuje się jak PrintWriter. Dlatego println() na ekran nie wymaga try.'),
    54: Q('B', 'Który zapis da bufor, autoFlush i dopisywanie naraz?', ['new PrintWriter("a.txt", true)', 'new PrintWriter(new BufferedWriter(new FileWriter("a.txt", true)), true)', 'new PrintWriter(new FileWriter("a.txt"), true)', 'new BufferedWriter(new PrintWriter("a.txt", true))'], 'Pierwsze true dotyczy dopisywania, drugie wysyłania po każdym wierszu.'),
    55: Q('A', 'System.out.println(5) i println("5"). Czemu jedna nazwa działa dla obu?', ['Jest wiele wersji println()', 'Java zgaduje typ', '5 zamienia się w kompilatorze na „5”', 'println() przyjmuje tylko napisy'], 'Kompilator wybiera wersję po typie argumentu. To przeciążanie metod.'),
    56: Q('C', 'Co wypisze:', ['a b1', 'wyjątek', 'ab1', '1ab'], 'append() i printf() zwracają ten sam PrintWriter, więc można je łączyć kropkami.', M('', 'StringWriter pamiec = new StringWriter();\nnew PrintWriter(pamiec).append("a").append("b").printf("%d", 1);\nSystem.out.println(pamiec);')),
    57: Q('B', 'Czemu System.out.println((String) null) działa, a println(null) się nie kompiluje?', ['null trzeba pisać z dużej litery', 'Kompilator nie wie, którą wersję wybrać', 'println() nie lubi null', 'Drugie rzuca wyjątek'], 'null pasuje i do String, i do char[]. Z rzutowaniem wypisze słowo null.'),
    58: Q('D', 'new PrintWriter(System.out).println("hej") nic nie wypisuje. Czemu?', ['System.out przyjmuje tylko liczby', 'Trzeba użyć printf()', 'Ekran jest zajęty', 'Tekst czeka w buforze'], 'Wywołaj flush() albo utwórz new PrintWriter(System.out, true).'),
    59: Q('D', 'Program na Javie 17 zapisał plik przez PrintWriter bez kodowania. Na Windows polskie litery są źle widoczne w UTF-8. Czemu?', ['PrintWriter nie zna polskich liter', 'Brakuje %n', 'Plik jest za krótki', 'Użył kodowania systemu'], 'Od Javy 18 domyślny jest UTF-8. W starszych podaj go sam.'),
    60: Q('C', 'Chcesz zapisać zdjęcie. Czy PrintWriter się nada?', ['Tak, przez printf()', 'Tak, przez print(bajty)', 'Nie, on zapisuje tekst', 'Nie, bo zdjęcia są za duże'], 'print(tablica) zapisałby napis w rodzaju [B@1b6d3586. Użyj FileOutputStream.'),
    61: Q('B', 'Metoda wymaga parametru Writer. Czy podasz jej PrintWriter?', ['Nie, to inna klasa', 'Tak, PrintWriter to też Writer', 'Tak, ale po rzutowaniu', 'Tylko z autoFlush'], 'Dziedziczy po Writer. PrintStream dziedziczy za to po OutputStream.'),
    62: Q('A', 'out.write("kot") i out.print("kot"). Co je różni w pliku?', ['Nic', 'print() doda spację', 'write() doda enter', 'write() zapisze numer'], 'Różnica pojawia się przy liczbach: write(65) zapisze A.'),
    63: Q('B', 'Z autoFlush wołasz print("a"), print("b"), println("c"). Kiedy a trafi do pliku?', ['Od razu', 'Razem z c', 'Nigdy', 'Po minucie'], 'println() wysyła cały bufor, czyli także to, co czekało wcześniej.'),
    64: Q('A', 'try (PrintWriter out = new PrintWriter("a.txt")). Jaki wyjątek trzeba tu obsłużyć?', ['FileNotFoundException', 'Żadnego', 'EOFException', 'NullPointerException'], 'Rzuca go tworzenie, np. gdy nie ma katalogu. Dopiero println() i close() milczą.'),
    65: Q('C', 'Ktoś wywołał System.out.close(). Co z późniejszymi println()?', ['Rzucą wyjątek', 'Otworzą ekran znowu', 'Nic nie wypiszą', 'Wypiszą do System.err'], 'Bez żadnego błędu. Uważaj na try ( ... ) z klasą nałożoną na System.out, bo też go zamknie.'),
    66: Q('D', 'Chcesz tylko na chwilę wyciszyć wydruk. Co jest dobrym sposobem?', ['System.out.close()', 'System.out = null', 'Usunięcie println()', 'setOut() i przywrócenie'], 'Zamkniętego System.out nie otworzysz. Podmieniony wróci jednym setOut().'),
    67: Q('C', 'new PrintStream("log.txt"). Co się stanie, gdy plik już istnieje?', ['Poleci wyjątek', 'Dopisze na końcu', 'Zacznie go od nowa', 'Utworzy log2.txt'], 'Dopisywanie: new PrintStream(new FileOutputStream("log.txt", true)).'),
    68: Q('C', 'Najkrótszy zapis raportu do nowego pliku, z println()?', ['new PrintWriter(new BufferedWriter(new FileWriter("r.txt")))', 'new BufferedWriter("r.txt")', 'new PrintWriter("r.txt")', 'new FileWriter("r.txt")'], 'Sam otwiera plik i ma w środku bufor.'),
    69: Q('A', 'Budujesz sklep internetowy. Czemu nie logować przez println()?', ['Brakuje poziomów i ustawień', 'println() działa tylko w testach', 'Ekran się zapełni', 'println() nie zna liczb'], 'Biblioteka do logowania doda czas, poziom i plik, a drobne wpisy wyłączysz bez zmiany kodu.'),
    70: Q('A', 'Po co osobny System.err, skoro oba widać na ekranie?', ['Można je rozdzielić do plików', 'Jest szybszy', 'Zawsze jest czerwony', 'Zatrzymuje program'], 'java Main > wynik.txt zapisze tylko System.out, a błędy zostaną na ekranie. Kolor dodaje IDE.'),
    71: Q('C', 'Log bez autoFlush. Program nagle padł. Czego może brakować w pliku?', ['Pierwszych wierszy', 'Daty', 'Ostatnich wierszy', 'Niczego'], 'A to właśnie one mówią, co się stało przed awarią.'),
    72: Q('A', 'Kiedy lepiej wyłączyć autoFlush?', ['Przy długim raporcie na raz', 'Przy logu błędów', 'Gdy ktoś ogląda plik na żywo', 'Gdy program często pada'], 'Raport i tak jest potrzebny dopiero cały. close() zapisze resztę, a całość potrwa krócej.'),
    73: Q('D', 'Zapisujesz faktury. Czemu BufferedWriter jest pewniejszy niż PrintWriter?', ['Jest szybszy o połowę', 'Zapisuje większymi literami', 'Nie trzeba go zamykać', 'Rzuca wyjątek, gdy zapis się nie uda'], 'Przy PrintWriter trzeba pamiętać o checkError(), a o tym łatwo zapomnieć.'),
    74: Q('C', 'Która klasa ma checkError()?', ['BufferedWriter', 'DataOutputStream', 'PrintStream', 'FileWriter'], 'Pozostałe rzucają IOException, więc jej nie potrzebują.'),
    75: Q('C', 'Czemu println() nie rzuca wyjątku, który trzeba obsłużyć?', ['Bo błędy się nie zdarzają', 'Bo robi to kompilator', 'Żeby każdy wydruk nie wymagał try', 'Bo używa innego dysku'], 'Wygoda kosztuje: o nieudanym zapisie musisz dowiedzieć się sam.'),
    76: Q('B', 'new PrintWriter(new BufferedWriter(new FileWriter("a.txt"))). Co jest nakładką na co?', ['FileWriter na PrintWriter', 'PrintWriter na BufferedWriter', 'BufferedWriter na PrintWriter', 'Żadne, to trzy pliki'], 'Czytaj od środka: plik, bufor, wygodne metody. Zamykasz tylko PrintWriter.'),
    77: Q('D', 'Czy PrintWriter na FileWriter bez BufferedWriter zapisuje na dysk po każdym znaku?', ['Tak, zawsze', 'Tak, bez autoFlush', 'Tylko cyfry', 'Nie, FileWriter ma mały bufor'], 'Dlatego przed flush() plik bywa pusty. BufferedWriter dokłada większy bufor.'),
    78: Q('D', 'Jak zapisać do napisu pełny opis wyjątku razem z miejscem błędu?', ['e.getMessage()', 'e.toString()', 'String.valueOf(e)', 'e.printStackTrace(new PrintWriter(stringWriter))'], 'Dwa środkowe dają tylko jeden wiersz, a getMessage() sam komunikat.'),
    79: Q('C', 'Gdzie wypisuje samo e.printStackTrace()?', ['Do System.out', 'Do pliku error.log', 'Do System.err', 'Nigdzie'], 'Dlatego po java Main > wynik.txt opis błędu nadal widać na ekranie.'),
    80: Q('C', 'System.out.println(osoba) wypisuje Osoba@1b6d3586. Co zrobić?', ['Użyć printf("%d")', 'Włączyć autoFlush', 'Napisać toString()', 'Użyć System.err'], 'println() woła toString(). record ma go gotowego.'),
    81: Q('C', 'Dwa testy działają jednocześnie i oba robią System.setOut(). Co może się stać?', ['Każdy dostanie swój ekran', 'Kod się nie skompiluje', 'Jeden przechwyci wydruk drugiego', 'Testy się posortują'], 'System.out jest jeden na cały program, wspólny dla wszystkich wątków.'),
    82: Q('A', 'Jak uniknąć tego kłopotu w testach?', ['Podać cel jako parametr metody', 'Wołać setOut() częściej', 'Używać System.err', 'Wyłączyć autoFlush'], 'Test poda własny PrintStream do pamięci i nikomu nie przeszkodzi.'),
    83: Q('D', 'Która metoda najłatwiej wypisze raport raz na ekran, a raz do pliku?', ['raport() z System.out w środku', 'raport(String nazwaEkranu)', 'raport(boolean ekran)', 'raport(PrintStream out)'], 'Podajesz System.out albo strumień do pliku, a kod w środku się nie zmienia.'),
    84: Q('C', 'Napisz raz, użyj wszędzie: jaki typ parametru przyjmie i plik, i StringWriter?', ['FileWriter', 'PrintStream', 'PrintWriter', 'String'], 'Oba można w niego owinąć. StringWriter nie jest strumieniem bajtów, więc PrintStream odpada.'),
    85: Q('C', 'Consumer<String> c = System.out::println; potem setOut(plik). Gdzie pisze c.accept("a")?', ['Do pliku', 'Nigdzie', 'Na stary ekran', 'W oba miejsca'], 'c zapamiętało obiekt, na który System.out wskazywało wcześniej. Lambda s -> System.out.println(s) sprawdziłaby go od nowa.'),
    86: Q('A', 'Która klasa jest starsza: PrintStream czy PrintWriter?', ['PrintStream', 'PrintWriter', 'Obie z Javy 8', 'Obie z Javy 21'], 'PrintStream jest od początku Javy, więc System.out już przy nim został.'),
    87: Q('A', 'Co wypisze:', ['3a12', '12a12', '3a3', '1212a'], 'Od lewej: 1 + 2 to jeszcze liczby, czyli 3. Po napisie „a” plus już tylko skleja.', M('', 'System.out.println(1 + 2 + "a" + 1 + 2);')),
    88: Q('D', 'printf("%s ma %s lat", "Ala") rzuca wyjątek. Czemu?', ['Lata muszą mieć %d', 'Brakuje %n', 'Ala to nie liczba', 'Wzór czeka na dwie wartości'], 'To MissingFormatArgumentException. Nadmiarowa wartość zostałaby po cichu pominięta.'),
    89: Q('C', 'println() nic nie pokazuje, choć kod na pewno się wykonuje. Co sprawdzić?', ['Rozmiar okna', 'Wersję printf()', 'Czy ktoś nie zmienił System.out', 'Liczbę wątków'], 'Mógł go podmienić lub zamknąć inny kod. Szukaj setOut( i System.out.close().'),
    90: Q('A', 'Numer 7 ma wyglądać jak 007. Który wzór?', ['%03d', '%3d', '%.3d', '%-3d'], 'Zero przed szerokością dopełnia zerami zamiast spacji.'),
    91: Q('D', 'Wypisujesz tabelę, a kolumny się rozjeżdżają. Co pomoże?', ['Więcej println()', 'autoFlush', 'Kilka spacji przy każdym', 'Szerokości we wzorze, np. %-10s'], 'Każde pole dostanie tyle samo znaków, o ile nazwa się w nim mieści.'),
    92: Q('D', 'Masz OutputStream z sieci i chcesz wysłać wiersz tekstu. Co jest dobre?', ['new FileWriter(out)', 'new StringWriter(out)', 'out.println("hej")', 'new PrintWriter(out, true).println("hej")'], 'true wyśle wiersz od razu. Bez tego odbiorca czekałby na pełny bufor.'),
    93: Q('A', 'Kod łapie IOException wokół out.println() z PrintWriter i zgłasza sukces. Co jest nie tak?', ['println() nigdy go nie rzuci', 'Trzeba złapać Exception', 'Nic, to dobry kod', 'Trzeba złapać go dwa razy'], 'Sukces pojawi się też przy pełnym dysku. Sprawdź checkError().'),
    94: Q('D', 'Uruchamiasz gotowy program i chcesz jego wydruk w pliku. Najprościej?', ['Dodać setOut() i skompilować', 'Zrobić zrzut ekranu', 'Przepisać wynik', 'java Main > wynik.txt'], 'Zrobi to terminal, bez zmian w kodzie. >> dopisze na końcu pliku.'),
    95: Q('B', 'Który zestaw jest dobry dla zwykłego raportu?', ['PrintWriter bez close()', 'try ( ... ), printf() i na końcu checkError()', 'autoFlush i print()', 'System.setOut() bez finally'], 'Masz pewne zamknięcie, równe kolumny i wiesz, czy się udało.'),
    96: Q('B', 'PrintWriter zamienia liczby na tekst. Która klasa zamienia tekst na liczby?', ['PrintStream', 'Scanner', 'FileWriter', 'StringWriter'], 'Ma nextInt() i nextDouble(). Poznasz ją w następnej lekcji.'),
    97: Q('A', 'Zapisujesz CSV przez printf("%s;%.2f%n"). Program do faktur w USA źle czyta ceny. Co poprawić?', ['Dodać Locale.US', 'Zmienić %n na \\n', 'Usunąć średnik', 'Zapisać dwa razy'], 'U ciebie zapisało się 2,50, a tam oczekują 2.50.'),
    98: Q('B', 'Pole tekstowe w CSV zawiera przecinek: „Nowak, Jan”. Co zrobi printf("%s,%s")?', ['Usunie przecinek', 'Zapisze jedno pole za dużo', 'Doda cudzysłowy', 'Rzuci wyjątek'], 'Przy odczycie split(",") da trzy części. Dlatego do CSV używa się bibliotek lub cudzysłowów.'),
    99: Q('B', 'Zamykasz PrintWriter nałożony na BufferedWriter i FileWriter. Co się dzieje?', ['Zamyka się tylko PrintWriter', 'Reszta tekstu trafia do pliku i wszystko się zamyka', 'Plik zostaje otwarty', 'Trzeba zamknąć pozostałe dwa'], 'Zamykanie idzie do środka, tak jak w poprzednich lekcjach.'),
    100: Q('C', 'Masz trzy zadania: raport z kolumnami, liczby dla programu, kopia zdjęcia. Co do czego?', ['Wszystko przez PrintWriter', 'DataOutputStream, PrintWriter, FileWriter', 'PrintWriter, DataOutputStream, Files.copy()', 'FileWriter, PrintWriter, PrintStream'], 'Tekst dla ludzi, bajty dla programu i gotowa metoda do kopiowania.'),
  },
  grafiki: [
    { plik: 'q-szerokosc', pytania: [26, 27, 38, 90, 91], svg: ['warstwy', { title: 'Szerokość pola w printf()',
      alt: 'Procent -6s dosuwa do lewej, procent 6s do prawej, procent 03d dopełnia zerami, za mała szerokość nie ucina.',
      rows: [{ name: '%-6s', desc: '"ser" do lewej', tag: '[ser\u00a0\u00a0\u00a0]', tone: 'ok' }, { name: '%6s', desc: '"ser" do prawej', tag: '[\u00a0\u00a0\u00a0ser]', tone: 'ok' }, { name: '%03d', desc: '7 dopełnione zerami', tag: '[007]', tone: 'net' }, { name: '%3s', desc: '"kotek" jest dłuższy, więc zostaje cały', tag: '[kotek]', tone: 'host' }], note: 'Liczba to najmniejsza szerokość, a nie największa.' }] },
    { plik: 'q-kraj', pytania: [28, 40, 97], svg: ['warstwy', { title: 'Ten sam printf() w dwóch krajach',
      alt: 'Procent .2f z 2.5 daje w Polsce 2,50, w USA 2.50. Z podziałem na tysiące 1 234,50 i 1,234.50.',
      rows: [{ name: '%.2f, Polska', desc: '2.5', tag: '2,50', tone: 'host' }, { name: '%.2f, USA', desc: '2.5', tag: '2.50', tone: 'net' }, { name: '%,.2f, Polska', desc: '1234.5', tag: '1 234,50', tone: 'host' }, { name: '%,.2f, USA', desc: '1234.5', tag: '1,234.50', tone: 'net' }], note: 'Dla programów podaj zawsze Locale.US.' }] },
    { plik: 'q-bledy', pytania: [18, 19, 37, 73, 93], svg: ['warstwy', { title: 'Dysk jest pełny. Kto to zgłosi?',
      alt: 'BufferedWriter rzuca IOException, PrintWriter milczy, dopiero checkError zwraca true.',
      rows: [{ name: 'BufferedWriter', desc: 'przy zapisie lub zamykaniu', tag: 'IOException', tone: 'ok' }, { name: 'PrintWriter', desc: 'przy println()', tag: 'cisza', tone: 'no' }, { name: 'PrintWriter', desc: 'gdy zapytasz: checkError()', tag: 'true', tone: 'host' }], note: 'Ważnych danych nie zapisuj bez sprawdzenia.' }] },
    { plik: 'q-podmiana', pytania: [15, 16, 39, 48, 49, 66], svg: ['przeplyw', { title: 'Przechwycenie wydruku metody',
      alt: 'Zapamiętaj ekran, podmień System.out na pamięć, uruchom metodę, przywróć ekran w finally.',
      steps: [{ code: 'ekran = out', lines: ['zapamiętaj', 'stary cel'], tone: 'net' }, { code: 'setOut(pamiec)', lines: ['od teraz', 'pisze w pamięć'], tone: 'host' }, { code: 'metoda()', lines: ['jej println()', 'łapiesz'], tone: 'ok' }, { code: 'setOut(ekran)', lines: ['w finally,', 'zawsze'], tone: 'ok' }],
      note: 'Bez ostatniego kroku cały program przestaje pisać na ekran.' }] },
    { plik: 'q-out-err', pytania: [70, 79, 94], svg: ['warstwy', { title: 'java Main > wynik.txt',
      alt: 'System.out trafia do pliku, System.err i printStackTrace zostają na ekranie.',
      rows: [{ name: 'System.out', desc: 'zwykły wydruk', tag: 'wynik.txt', tone: 'ok' }, { name: 'System.err', desc: 'komunikaty o błędach', tag: 'ekran', tone: 'no' }, { name: 'printStackTrace()', desc: 'używa System.err', tag: 'ekran', tone: 'no' }], note: 'Dzięki temu błąd nie ginie w pliku z wynikiem.' }] },
    { plik: 'q-warstwy', pytania: [54, 76, 77, 99], svg: ['przeplyw', { title: 'Jeden wiersz w drodze do pliku',
      alt: 'PrintWriter zamienia wartości na tekst, BufferedWriter zbiera, FileWriter zamienia na bajty i zapisuje.',
      steps: [{ code: 'PrintWriter', lines: ['zamienia 2.5', 'na tekst'], tone: 'ok' }, { code: 'BufferedWriter', lines: ['zbiera', 'w pamięci'], tone: 'host' }, { code: 'FileWriter', lines: ['robi z liter', 'bajty'], tone: 'net' }, { code: 'plik', lines: ['po flush()', 'lub close()'], tone: 'net' }],
      note: 'Zamykasz tylko PrintWriter. Reszta zamknie się sama.' }] },
    { plik: 'q-write-print', pytania: [33, 62], svg: ['warstwy', { title: 'write() i print() dla liczby',
      alt: 'write(65) zapisuje literę A, print(65) zapisuje 65, write("65") zapisuje 65.',
      rows: [{ name: 'write(65)', desc: 'numer znaku', tag: 'A', tone: 'no' }, { name: 'print(65)', desc: 'cyfry', tag: '65', tone: 'ok' }, { name: 'write("65")', desc: 'gotowy napis', tag: '65', tone: 'ok' }], note: 'Do liczb używaj print() i println().' }] },
  ],
};
