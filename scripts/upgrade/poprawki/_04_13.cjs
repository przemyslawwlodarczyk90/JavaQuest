// 04/13 try-with-resources
const LAMPA = `class Lampa implements AutoCloseable {
    final String nazwa;

    Lampa(String nazwa) {
        this.nazwa = nazwa;
        System.out.print("+" + nazwa + " ");
    }

    public void close() {
        System.out.print("-" + nazwa + " ");
    }
}`;
const PSUJA = `class Psuja implements AutoCloseable {
    public void close() {
        throw new IllegalStateException("zamykanie");
    }
}`;
const M = (klasy, main) => (klasy ? klasy + '\n\n' : '') + 'public class Main {\n    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => '        ' + x).join('\n') + '\n    }\n}';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const imp = (...n) => [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n';
const F = ['io.IOException', 'nio.file.Files', 'nio.file.Path'];
const RW = [...F, 'io.BufferedReader', 'io.BufferedWriter'];
const main = (body, wyj) => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const IO = 'IOException';
const RES = `static class Resource implements AutoCloseable {
    private final String name;

    Resource(String name) {
        this.name = name;
        System.out.println("otwieram " + name);
    }

    @Override
    public void close() {
        System.out.println("zamykam " + name);
    }
}

`;
const FAIL = `static class Failing implements AutoCloseable {
    private final String name;

    Failing(String name) {
        this.name = name;
    }

    @Override
    public void close() {
        throw new IllegalStateException("zamykanie " + name);
    }
}

`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Otwarty plik trzeba zamknąć, także wtedy, gdy po drodze poleci wyjątek. Pilnowanie tego ręcznie łatwo zepsuć. Dlatego Java ma `try` z nawiasem: co w nim otworzysz, zostanie zamknięte samo.' },
    { naglowek: 'Czym jest try-with-resources — i czym NIE jest', nowyNaglowek: 'try z nawiasem', tekst: 'Po angielsku nazywa się to try-with-resources, czyli „try z zasobami”. Zasób to coś, co trzeba po sobie zamknąć: plik, połączenie z bazą, gniazdo sieciowe.\n\nW nawiasie może stać każdy obiekt, którego klasa implementuje `AutoCloseable`. Ten interfejs ma jedną metodę: `close()`. Java wywoła ją przy wyjściu z bloku, bez względu na powód: koniec kodu, `return` albo wyjątek.' },
    { naglowek: 'Try-with-resources jako drzwi z samozamykaczem', nowyNaglowek: 'Drzwi, które zamykają się same', tekst: 'Zwykłe drzwi trzeba za sobą zamknąć, a w pośpiechu łatwo zapomnieć. Drzwi w sklepie zamykają się same: gdy wychodzisz spokojnie i gdy wybiegasz. `try ( ... )` to takie drzwi, a wyjątek to bieg do wyjścia.' },
    { naglowek: 'Kolejność zamykania wielu zasobów: odwrotna do deklaracji', nowyNaglowek: 'Zamykanie od ostatniego', tekst: 'Zasoby rozdzielasz średnikiem. Późniejszy może korzystać z wcześniejszego, więc zamyka się go pierwszego.', kod: `try (Zasob a = new Zasob("A");
     Zasob b = new Zasob("B");
     Zasob c = new Zasob("C")) {
    // praca
}
// otwieranie: A, B, C
// zamykanie:  C, B, A`, grafika: { plik: 'kolejnosc', svg: ['przeplyw', {
      title: 'try (A a = ...; B b = ...) { praca }',
      alt: 'Otwarcie A, otwarcie B, praca, zamknięcie B, zamknięcie A.',
      steps: [{ code: 'A', lines: ['otwórz'], tone: 'net' }, { code: 'B', lines: ['otwórz'], tone: 'host' }, { code: '{ }', lines: ['praca'], tone: 'ok' }, { code: 'B', lines: ['zamknij'], tone: 'host' }, { code: 'A', lines: ['zamknij'], tone: 'net' }],
      note: 'Dopiero potem działa catch, a po nim finally.' }] } },
    { naglowek: 'Najprostszy przypadek: własny zasób AutoCloseable', nowyNaglowek: 'Własny zasób', tekst: 'Metoda `close()` w interfejsie ma dopisane `throws Exception`. Gdy twoja nic nie rzuca, pomiń to, a nikt nie będzie musiał łapać wyjątku.', kod: `class Lampa implements AutoCloseable {
    Lampa() { System.out.println("włączam"); }

    void swiec() { System.out.println("świeci"); }

    @Override
    public void close() { System.out.println("wyłączam"); }
}

try (Lampa lampa = new Lampa()) {
    lampa.swiec();
} // włączam, świeci, wyłączam` },
    { naglowek: 'Praktyczny przypadek: strumienie plikowe', nowyNaglowek: 'Praktyka: pliki', tekst: 'Zamknięcie zapisu ma jeszcze jeden skutek: dane z bufora trafiają do pliku. Dlatego odczyt jest dopiero w drugim bloku.', kod: `Path plik = Path.of("dane.txt");
try (BufferedWriter zapis = Files.newBufferedWriter(plik)) {
    zapis.write("Ala ma kota");
} // tu tekst na pewno opuszcza bufor

try (BufferedReader odczyt = Files.newBufferedReader(plik)) {
    System.out.println(odczyt.readLine());
}` },
    { naglowek: 'Co dzieje się, gdy blok try RZUCA wyjątek', nowyNaglowek: 'Co się dzieje przy wyjątku', tekst: '1. W bloku poleciał wyjątek, więc dalszy kod bloku jest pomijany.\n2. Java zamyka zasoby, od ostatniego do pierwszego.\n3. Dopiero teraz działa `catch`. Zasoby są już zamknięte, a ich zmienne niewidoczne.\n4. Na końcu wykona się `finally`, jeśli jest.\n\nGdy wyjątek poleci już przy otwieraniu drugiego zasobu, pierwszy też zostanie zamknięty.' },
    { naglowek: 'Closeable a AutoCloseable', tekst: '`Closeable` to rodzaj `AutoCloseable` dla plików i strumieni. Jego `close()` może rzucić tylko `IOException`, a drugie wywołanie ma nic nie robić.\n\nWe własnej klasie wystarczy `AutoCloseable`. Zadbaj, żeby i u ciebie ponowne `close()` było bezpieczne.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Pliki: `BufferedReader`, `BufferedWriter`, `Files.lines()`, `Files.walk()`.\n- Baza danych: połączenie, zapytanie i wynik.\n- Sieć: gniazda i odpowiedzi serwera.\n- Pula wątków: `ExecutorService`, od Javy 19.\n- Własne klasy, które coś zaczynają i muszą to skończyć.' },
    { naglowek: 'Pułapka: ręczny finally gubi wyjątek z close(), przykrywając oryginalny błąd', nowyNaglowek: 'Pułapka: dwa wyjątki naraz', tekst: 'Praca się nie udała, a potem nie udało się też zamknięcie. Są dwa wyjątki, a dalej może polecieć tylko jeden. Z ręcznym `finally` wygrywa ten z zamykania i nie dowiesz się, co było prawdziwą przyczyną.', grafika: { plik: 'dwa-wyjatki', svg: ['warstwy', {
      title: 'Błąd w pracy i błąd w close(). Co zobaczysz?',
      alt: 'Ręczny finally pokazuje tylko błąd zamykania. try z nawiasem pokazuje błąd pracy, a błąd zamykania w getSuppressed.',
      rows: [{ name: 'finally', desc: 'błąd z close()', tag: 'widoczny', tone: 'host' }, { name: 'finally', desc: 'błąd z pracy, czyli przyczyna', tag: 'zgubiony', tone: 'no' }, { name: 'try ( ... )', desc: 'błąd z pracy, czyli przyczyna', tag: 'główny', tone: 'ok' }, { name: 'try ( ... )', desc: 'błąd z close()', tag: 'dołączony', tone: 'net' }],
      note: 'Dołączone wyjątki odczytasz przez getSuppressed().' }] } },
    { naglowek: 'Ręczny finally gubi oryginalny wyjątek', nowyNaglowek: 'Ręczne finally', tekst: 'Do tego trzeba pamiętać o `null`, bo plik mógł się w ogóle nie otworzyć.', kod: `FileWriter zapis = null;
try {
    zapis = new FileWriter("plik.txt");
    throw new RuntimeException("prawdziwy problem");
} finally {
    if (zapis != null) zapis.close(); // wyjątek stąd zastąpi tamten
}` },
    { naglowek: 'Naprawa: try-with-resources zachowuje oba wyjątki', nowyNaglowek: 'Naprawa: oba wyjątki zostają', tekst: 'Główny jest wyjątek z pracy. Ten z zamykania zostaje do niego dołączony i widać go też w `printStackTrace()`, przy słowie `Suppressed`.', kod: `try (FileWriter zapis = new FileWriter("plik.txt")) {
    throw new RuntimeException("prawdziwy problem");
} catch (RuntimeException e) {
    System.out.println(e.getMessage()); // prawdziwy problem
    for (Throwable dodatkowy : e.getSuppressed()) {
        System.out.println("przy zamykaniu: " + dodatkowy);
    }
}` },
    { naglowek: 'Kiedy try-with-resources', nowyNaglowek: 'Kiedy używać', tekst: '- Coś ma metodę `close()` i sam to otworzyłeś: `try ( ... )`.\n- Dostałeś otwarty zasób od kogoś: zwykle zamyka go ten, kto otworzył.\n- Trzeba przywrócić ustawienie albo zwolnić blokadę: zwykłe `finally`.\n- Obiekt ma żyć dłużej niż metoda: trzymaj go w polu klasy, która sama jest `AutoCloseable`.\n\nZamknięcie to nie cofnięcie zmian. To, co zapisałeś przed wyjątkiem, zostaje w pliku.' },
    { naglowek: 'Podsumowanie', tekst: 'Zasób z nawiasu `try ( ... )` zostanie zamknięty zawsze, od ostatniego do pierwszego, jeszcze przed `catch` i `finally`. Gdy zawiedzie i praca, i zamykanie, główny jest wyjątek z pracy, a drugi znajdziesz w `getSuppressed()`. Własna klasa potrzebuje tylko `AutoCloseable` i metody `close()`.' },
  ],
  zamiany: [],
  zadania: {
    1: { prompt: 'Napisz klasę Lamp z AutoCloseable: konstruktor wypisuje „włączam”, shine() „świeci”, a close() „wyłączam”. Użyj jej w try ( ... ) i wypisz coś za blokiem.', hint: 'close() musi być public i nie musi mieć throws.', solution: `static class Lamp implements AutoCloseable {
    Lamp() {
        System.out.println("włączam");
    }

    void shine() {
        System.out.println("świeci");
    }

    @Override
    public void close() {
        System.out.println("wyłączam");
    }
}

` + main(`try (Lamp lamp = new Lamp()) {
    lamp.shine();
}
System.out.println("za blokiem"); // włączam, świeci, wyłączam, za blokiem`) },
    2: { prompt: 'Otwórz w jednym try dwa zasoby: „pierwszy” i „drugi”. Klasa Resource ma wypisywać otwarcie i zamknięcie. Przewidź kolejność przed uruchomieniem.', hint: 'Deklaracje rozdziel średnikiem. Zamykanie idzie od końca.', solution: RES + main(`try (Resource a = new Resource("pierwszy");
     Resource b = new Resource("drugi")) {
    System.out.println("praca");
}
// otwieram pierwszy, otwieram drugi, praca, zamykam drugi, zamykam pierwszy`) },
    3: { prompt: 'Rzuć wyjątek w bloku try z zasobem. Dodaj catch i finally, w każdym wypisz jego nazwę. W jakiej kolejności zadziałają close(), catch i finally?', hint: 'Zasób zamyka się przed wejściem do catch.', solution: RES + main(`try (Resource r = new Resource("plik")) {
    throw new RuntimeException("błąd");
} catch (RuntimeException e) {
    System.out.println("catch: " + e.getMessage());
} finally {
    System.out.println("finally");
}
// otwieram plik, zamykam plik, catch: błąd, finally`) },
    4: { prompt: 'Napisz to samo dwa razy: z try ( ... ) i ręcznie z finally. W wersji ręcznej otwarcie może się nie udać, więc sprawdzaj null.', hint: 'Zmienna przed try z wartością null, przypisanie w środku, a w finally warunek.', solution: RES + main(`try (Resource r = new Resource("A")) {
    System.out.println("praca");
}

Resource r = null;
try {
    r = new Resource("B");
    System.out.println("praca");
} finally {
    if (r != null) r.close();
}`) },
    5: { prompt: 'Napisz zasób, którego close() rzuca IOException. Użyj go i złap wyjątek. Praca w bloku się udała, więc skąd wyjątek?', hint: 'close() z throws IOException wymaga catch albo throws, choć sam go nie wywołujesz.', solution: imp('io.IOException') + `static class Stubborn implements AutoCloseable {
    @Override
    public void close() throws IOException {
        throw new IOException("nie da się zamknąć");
    }
}

` + main(`try (Stubborn s = new Stubborn()) {
    System.out.println("praca się udała");
} catch (IOException e) {
    System.out.println(e.getMessage()); // nie da się zamknąć
    System.out.println(e.getSuppressed().length); // 0, to jedyny wyjątek
}`) },
    6: { prompt: 'Zapisz trzy wiersze przez BufferedWriter i odczytaj je przez BufferedReader, każdy w swoim try. Sprawdź rozmiar pliku jeszcze przed zamknięciem zapisu.', hint: 'Przed zamknięciem tekst jest w buforze, więc Files.size() pokaże 0.', solution: imp(...RW) + main(`Path file = Files.createTempFile("zad", ".txt");
try (BufferedWriter writer = Files.newBufferedWriter(file)) {
    for (int i = 1; i <= 3; i++) {
        writer.write("wiersz " + i);
        writer.newLine();
    }
    System.out.println("w pliku: " + Files.size(file)); // 0
}
try (BufferedReader reader = Files.newBufferedReader(file)) {
    String line;
    while ((line = reader.readLine()) != null) System.out.println(line);
}
Files.delete(file);`, IO) },
    7: { prompt: 'Przepisz plik do drugiego, zamieniając tekst na wielkie litery. Oba pliki otwórz w jednym try.', hint: 'Najpierw odczyt, potem zapis, rozdzielone średnikiem.', solution: imp(...RW) + main(`Path source = Files.createTempFile("zad", ".txt"), target = Files.createTempFile("zad", ".txt");
Files.writeString(source, "ala ma\\nkota\\n");
try (BufferedReader reader = Files.newBufferedReader(source);
     BufferedWriter writer = Files.newBufferedWriter(target)) {
    String line;
    while ((line = reader.readLine()) != null) {
        writer.write(line.toUpperCase());
        writer.newLine();
    }
}
System.out.println(Files.readAllLines(target)); // [ALA MA, KOTA]
Files.delete(source);
Files.delete(target);`, IO) },
    8: { prompt: 'Utwórz zasób przed blokiem i podaj w nawiasie samą zmienną. Co się stanie, gdy wcześniej przypiszesz jej coś drugi raz?', hint: 'Działa od Javy 9. Zmienna nie może być zmieniana, inaczej kod się nie skompiluje.', solution: RES + main(`Resource r = new Resource("z zewnątrz");
// r = new Resource("inny"); // z tą linią try (r) się nie skompiluje
try (r) {
    System.out.println("praca");
}
System.out.println("za blokiem r jest widoczne, ale zamknięte");`) },
    9: { prompt: 'Napisz klasę z Closeable, w której drugie close() nic nie robi. Wywołaj close() dodatkowo ręcznie w środku bloku.', hint: 'Pole boolean closed. Na początku close() sprawdź je i wyjdź.', solution: imp('io.Closeable') + `static class Door implements Closeable {
    private boolean closed;

    @Override
    public void close() { // węższe niż w interfejsie: bez throws
        if (closed) return;
        closed = true;
        System.out.println("zamykam");
    }
}

` + main(`try (Door door = new Door()) {
    door.close(); // ręcznie
    System.out.println("praca");
} // zamykam wypisze się tylko raz`) },
    10: { prompt: 'Zamień tekst z pliku na liczbę. Jednym catch obsłuż błędny format i brak drugiego wiersza, osobnym brak pliku. Sprawdź wszystkie trzy przypadki.', hint: 'catch (NumberFormatException | IllegalStateException e). Brak pliku to NoSuchFileException.', solution: imp(...F, 'io.BufferedReader', 'nio.file.NoSuchFileException') + `static void sum(Path file) throws IOException {
    try (BufferedReader reader = Files.newBufferedReader(file)) {
        int first = Integer.parseInt(reader.readLine());
        String second = reader.readLine();
        if (second == null) throw new IllegalStateException("brak drugiej liczby");
        System.out.println(first + Integer.parseInt(second));
    } catch (NumberFormatException | IllegalStateException e) {
        System.out.println("zła treść: " + e.getMessage());
    } catch (NoSuchFileException e) {
        System.out.println("nie ma pliku");
    }
}

` + main(`Path file = Files.createTempFile("zad", ".txt");
for (String text : new String[]{"2\\n3", "2\\nkot", "2"}) {
    Files.writeString(file, text);
    sum(file); // 5, potem dwa komunikaty
}
Files.delete(file);
sum(file); // nie ma pliku`, IO) },
    11: { prompt: 'Rzuć wyjątek w bloku i drugi w close(). Wypisz główny i dołączony. Potem zrób to samo z ręcznym finally i porównaj.', hint: 'W pierwszej wersji użyj getSuppressed(). W drugiej wyjątek z pracy zniknie.', solution: FAIL + main(`try (Failing f = new Failing("A")) {
    throw new RuntimeException("praca");
} catch (RuntimeException e) {
    System.out.println(e.getMessage() + ", dołączony: " + e.getSuppressed()[0].getMessage());
}

Failing f = new Failing("B");
try {
    try {
        throw new RuntimeException("praca");
    } finally {
        f.close();
    }
} catch (RuntimeException e) {
    System.out.println(e.getMessage() + ", dołączonych: " + e.getSuppressed().length); // zamykanie B, 0
}`) },
    12: { prompt: 'Otwórz trzy zasoby, które wszystkie zawodzą przy zamykaniu. Sprawdź listę dołączonych wyjątków raz z błędem w bloku, a raz bez niego.', hint: 'Bez błędu w bloku główny jest pierwszy wyjątek z zamykania, czyli z ostatniego zasobu.', solution: FAIL + `static void run(boolean failInside) {
    try (Failing a = new Failing("A"); Failing b = new Failing("B"); Failing c = new Failing("C")) {
        if (failInside) throw new RuntimeException("praca");
    } catch (RuntimeException e) {
        System.out.print(e.getMessage() + " <-");
        for (Throwable t : e.getSuppressed()) System.out.print(" " + t.getMessage() + ",");
        System.out.println();
    }
}

` + main(`run(true);  // praca <- C, B, A
run(false); // zamykanie C <- B, A`) },
    13: { prompt: 'Napisz zasób, który liczy otwarte sztuki w polu statycznym. Otwórz trzy, rzuć wyjątek i sprawdź licznik w bloku i po nim.', hint: 'Konstruktor zwiększa, close() zmniejsza. Po bloku ma być 0.', solution: `static class Counted implements AutoCloseable {
    static int open;

    Counted() {
        open++;
    }

    @Override
    public void close() {
        open--;
    }
}

` + main(`try (Counted a = new Counted(); Counted b = new Counted(); Counted c = new Counted()) {
    System.out.println(Counted.open); // 3
    throw new RuntimeException("błąd");
} catch (RuntimeException e) {
    System.out.println(Counted.open); // 0
}`) },
    14: { prompt: 'Napisz zasób Task(nazwa, plik), który przy zamknięciu dopisuje do pliku nazwę i czas trwania w milisekundach. Użyj dwóch, jeden w drugim.', hint: 'Czas startu zapamiętaj w konstruktorze przez System.nanoTime(). Dopisuj z CREATE i APPEND.', solution: imp(...F, 'nio.file.StandardOpenOption', 'util.List') + `static class Task implements AutoCloseable {
    private final String name;
    private final Path log;
    private final long start = System.nanoTime();

    Task(String name, Path log) {
        this.name = name;
        this.log = log;
    }

    @Override
    public void close() throws IOException {
        long millis = (System.nanoTime() - start) / 1_000_000;
        Files.writeString(log, name + ";" + millis + "\\n", StandardOpenOption.CREATE, StandardOpenOption.APPEND);
    }
}

` + main(`Path log = Files.createTempFile("zad", ".log");
try (Task all = new Task("całość", log)) {
    try (Task part = new Task("część", log)) {
        Thread.sleep(20);
    }
}
List<String> lines = Files.readAllLines(log);
System.out.println(lines.get(0).split(";")[0] + ", " + lines.get(1).split(";")[0]); // część, całość
Files.delete(log);`, 'Exception') },
    15: { prompt: 'W jednym try otwórz własny zasób i BufferedWriter. W close() własnego zasobu wypisz rozmiar pliku. Zamień kolejność w nawiasie i porównaj.', hint: 'Zasób podany pierwszy zamyka się ostatni, więc zobaczy już zapisany plik.', solution: imp(...F, 'io.BufferedWriter') + main(`Path file = Files.createTempFile("zad", ".txt");
AutoCloseable size = () -> System.out.println("rozmiar: " + Files.size(file));
try (size; BufferedWriter writer = Files.newBufferedWriter(file)) {
    writer.write("kot");
} // rozmiar: 3
try (BufferedWriter writer = Files.newBufferedWriter(file); size) {
    writer.write("kot");
} // rozmiar: 0, zapis jeszcze trzyma tekst w buforze
Files.delete(file);`, 'Exception') },
    16: { prompt: 'Napisz klasę Outer, która sama tworzy zasób wewnętrzny i zamyka go w swoim close(), nawet gdy jej własne sprzątanie rzuci wyjątek.', hint: 'W close() własne sprzątanie daj do try, a inner.close() do finally.', solution: RES + `static class Outer implements AutoCloseable {
    private final Resource inner = new Resource("wewnętrzny");

    @Override
    public void close() {
        try {
            System.out.println("sprzątam po sobie");
            throw new IllegalStateException("nie udało się");
        } finally {
            inner.close();
        }
    }
}

` + main(`try (Outer outer = new Outer()) {
    System.out.println("praca");
} catch (IllegalStateException e) {
    System.out.println(e.getMessage()); // wewnętrzny został zamknięty wcześniej
}`) },
    17: { prompt: 'Napisz countLines(plik) z Files.lines() i firstLine(plik) z BufferedReader. Obie mają same zamykać plik. Pokaż, że return w środku bloku nie przeszkadza.', hint: 'Po metodach spróbuj usunąć plik. Na Windows otwartego usunąć się nie da.', solution: imp(...F, 'io.BufferedReader', 'util.stream.Stream') + `static long countLines(Path file) throws IOException {
    try (Stream<String> lines = Files.lines(file)) {
        return lines.count();
    }
}

static String firstLine(Path file) throws IOException {
    try (BufferedReader reader = Files.newBufferedReader(file)) {
        return reader.readLine(); // plik i tak zostanie zamknięty
    }
}

` + main(`Path file = Files.createTempFile("zad", ".txt");
Files.writeString(file, "a\\nb\\nc\\n");
System.out.println(countLines(file) + " " + firstLine(file)); // 3 a
Files.delete(file);
System.out.println(Files.exists(file)); // false`, IO) },
    18: { prompt: 'Napisz klasę Transaction: bez wywołania commit() zamknięcie wypisuje „wycofuję”, a po nim „zatwierdzam”. Sprawdź sukces i wyjątek przed commit().', hint: 'close() nie wie o wyjątku. Wie tylko, czy wywołano commit(), dlatego wołaj je na samym końcu bloku.', solution: `static class Transaction implements AutoCloseable {
    private boolean committed;

    void commit() {
        committed = true;
    }

    @Override
    public void close() {
        System.out.println(committed ? "zatwierdzam" : "wycofuję");
    }
}

static void run(boolean fail) {
    try (Transaction transaction = new Transaction()) {
        if (fail) throw new IllegalStateException("błąd w połowie");
        transaction.commit();
    } catch (IllegalStateException e) {
        System.out.println(e.getMessage());
    }
}

` + main(`run(false); // zatwierdzam
run(true);  // wycofuję, błąd w połowie`) },
    19: { prompt: 'Napisz metodę, która w try ( ... ) robi return 42, a jej zasób zawodzi przy zamykaniu. Co dostanie wywołujący? Porównaj z return w finally.', hint: 'Wyjątek z close() wygrywa z return. Z kolei return w finally połyka wyjątek.', solution: FAIL + `static int fromTry() {
    try (Failing f = new Failing("A")) {
        return 42;
    }
}

@SuppressWarnings("finally")
static int fromFinally() {
    try {
        throw new IllegalStateException("ważny błąd");
    } finally {
        return 7; // tak nie rób: wyjątek znika
    }
}

` + main(`try {
    System.out.println(fromTry());
} catch (IllegalStateException e) {
    System.out.println("zamiast 42: " + e.getMessage());
}
System.out.println(fromFinally()); // 7`) },
    20: { prompt: 'Otwórz trzy zasoby przez zagnieżdżone try z finally, a potem to samo przez jeden try ( ... ). Porównaj wynik i długość.', hint: 'W wersji ręcznej każdy zasób potrzebuje własnego try i finally.', solution: RES + main(`Resource a = new Resource("A");
try {
    Resource b = new Resource("B");
    try {
        Resource c = new Resource("C");
        try {
            System.out.println("praca");
        } finally {
            c.close();
        }
    } finally {
        b.close();
    }
} finally {
    a.close();
}

try (Resource x = new Resource("A"); Resource y = new Resource("B"); Resource z = new Resource("C")) {
    System.out.println("praca");
}`) },
    21: { prompt: 'Napisz Closer dla nieznanej z góry liczby zasobów: add() zapamiętuje, close() zamyka wszystkie od ostatniego. Błąd jednego nie może przerwać zamykania pozostałych.', hint: 'Pierwszy wyjątek zapamiętaj, kolejne dołącz przez addSuppressed(), a na końcu rzuć.', solution: imp('util.ArrayDeque', 'util.Deque') + RES + FAIL + `static class Closer implements AutoCloseable {
    private final Deque<AutoCloseable> resources = new ArrayDeque<>();

    <T extends AutoCloseable> T add(T resource) {
        resources.push(resource);
        return resource;
    }

    @Override
    public void close() throws Exception {
        Exception first = null;
        while (!resources.isEmpty()) {
            try {
                resources.pop().close();
            } catch (Exception e) {
                if (first == null) first = e;
                else first.addSuppressed(e);
            }
        }
        if (first != null) throw first;
    }
}

` + main(`try (Closer closer = new Closer()) {
    closer.add(new Resource("A"));
    closer.add(new Failing("B"));
    closer.add(new Resource("C"));
} catch (Exception e) {
    System.out.println(e.getMessage()); // C i A zamknięte, mimo błędu B
}`) },
    22: { prompt: 'Drugi z trzech zasobów rzuca wyjątek w konstruktorze. Sprawdź, które zostaną zamknięte i czy blok się wykona.', hint: 'Zamykane są tylko te, które zdążyły powstać.', solution: RES + `static Resource broken() {
    throw new IllegalStateException("nie da się otworzyć");
}

` + main(`try (Resource a = new Resource("A");
     Resource b = broken();
     Resource c = new Resource("C")) {
    System.out.println("tu nie dojdzie");
} catch (IllegalStateException e) {
    System.out.println(e.getMessage());
}
// otwieram A, zamykam A, nie da się otworzyć`) },
    23: { prompt: 'Napisz print(wyjątek, poziom): wypisuje wyjątek, jego przyczynę i wszystkie dołączone, z wcięciem na każdy poziom.', hint: 'getCause() to jeden wyjątek albo null, getSuppressed() to tablica. Dla każdego wywołaj print() z poziomem o 1 większym.', solution: FAIL + `static void print(Throwable t, int level) {
    System.out.println("  ".repeat(level) + t.getMessage());
    if (t.getCause() != null) print(t.getCause(), level + 1);
    for (Throwable s : t.getSuppressed()) print(s, level + 1);
}

` + main(`try (Failing a = new Failing("A"); Failing b = new Failing("B")) {
    throw new RuntimeException("raport się nie udał", new IllegalArgumentException("zła data"));
} catch (RuntimeException e) {
    print(e, 0); // raport..., a pod nim: zła data, zamykanie B, zamykanie A
}`) },
    24: { prompt: 'Przepisuj plik wiersz po wierszu i rzuć wyjątek przy trzecim z pięciu. Ile wierszy będzie w wyniku? Popraw program tak, żeby po błędzie nie zostawał niepełny plik.', hint: 'Zamknięcie zapisuje bufor, więc dwa pierwsze wiersze zostają. W catch usuń wynik i rzuć wyjątek dalej.', solution: imp(...RW, 'util.List') + `static void copy(Path source, Path target) throws IOException {
    try (BufferedReader reader = Files.newBufferedReader(source);
         BufferedWriter writer = Files.newBufferedWriter(target)) {
        String line;
        while ((line = reader.readLine()) != null) {
            if (line.equals("3")) throw new IllegalStateException("zły wiersz 3");
            writer.write(line);
            writer.newLine();
        }
    }
}

static void copyOrNothing(Path source, Path target) throws IOException {
    try {
        copy(source, target);
    } catch (IOException | RuntimeException e) {
        Files.deleteIfExists(target);
        throw e;
    }
}

` + main(`Path source = Files.createTempFile("zad", ".txt"), target = Files.createTempFile("zad", ".txt");
Files.write(source, List.of("1", "2", "3", "4", "5"));
try {
    copy(source, target);
} catch (IllegalStateException e) {
    System.out.println(Files.readAllLines(target)); // [1, 2]
}
try {
    copyOrNothing(source, target);
} catch (IllegalStateException e) {
    System.out.println(Files.exists(target)); // false
}
Files.delete(source);`, IO) },
    25: { prompt: 'Napisz Borrowed<T>: konstruktor zabiera obiekt z puli, a close() go oddaje, najwyżej raz. Pusta pula ma dać wyjątek.', hint: 'Pula jako Deque: pop() rzuca NoSuchElementException, gdy jest pusta. Bez ochrony drugie close() oddałoby obiekt dwa razy.', solution: imp('util.ArrayDeque', 'util.Deque', 'util.List', 'util.NoSuchElementException') + `static class Borrowed<T> implements AutoCloseable {
    private final Deque<T> pool;
    private T item;

    Borrowed(Deque<T> pool) {
        this.pool = pool;
        this.item = pool.pop();
    }

    T get() {
        if (item == null) throw new IllegalStateException("już oddany");
        return item;
    }

    @Override
    public void close() {
        if (item == null) return;
        pool.push(item);
        item = null;
    }
}

` + main(`Deque<String> pool = new ArrayDeque<>(List.of("p1", "p2"));
try (Borrowed<String> a = new Borrowed<>(pool); Borrowed<String> b = new Borrowed<>(pool)) {
    System.out.println(a.get() + " " + b.get() + ", w puli: " + pool.size()); // p1 p2, w puli: 0
    new Borrowed<>(pool);
} catch (NoSuchElementException e) {
    System.out.println("pula pusta");
}
System.out.println(pool.size()); // 2`) },
    26: { prompt: 'Otwórz i zamknij zasób 1000 razy, a co dziesiąty raz rzuć wyjątek. Sprawdź, że nic nie zostało otwarte, i policz wyjątki.', hint: 'catch musi być w środku pętli, żeby jeden błąd jej nie przerwał.', solution: `static class Counted implements AutoCloseable {
    static int open;

    Counted() {
        open++;
    }

    @Override
    public void close() {
        open--;
    }
}

` + main(`int errors = 0;
for (int i = 0; i < 1000; i++) {
    try (Counted c = new Counted()) {
        if (i % 10 == 0) throw new IllegalStateException("co dziesiąty");
    } catch (IllegalStateException e) {
        errors++;
    }
}
System.out.println("otwarte: " + Counted.open + ", błędy: " + errors); // otwarte: 0, błędy: 100`) },
    27: { prompt: 'Zapisz do pliku raport o błędzie: główny wyjątek i dołączone, każdy w osobnym wierszu z nazwą klasy i treścią. Użyj własnego wyjątku ReportException.', hint: 'Zbierz wiersze do listy i zapisz przez Files.write().', solution: imp(...F, 'util.ArrayList', 'util.List') + FAIL + `static class ReportException extends RuntimeException {
    ReportException(String message) {
        super(message);
    }
}

static List<String> describe(Throwable main) {
    List<String> lines = new ArrayList<>();
    lines.add("główny: " + main.getClass().getSimpleName() + ": " + main.getMessage());
    for (Throwable t : main.getSuppressed()) {
        lines.add("przy zamykaniu: " + t.getClass().getSimpleName() + ": " + t.getMessage());
    }
    return lines;
}

` + main(`Path report = Files.createTempFile("zad", ".txt");
try (Failing f = new Failing("bazy")) {
    throw new ReportException("brak danych");
} catch (ReportException e) {
    Files.write(report, describe(e));
}
Files.readAllLines(report).forEach(System.out::println);
Files.delete(report);`, IO) },
    28: { prompt: 'Napisz SafeWriter: pisze do pliku .tmp, a dopiero po commit() zamknięcie zastępuje nim prawdziwy plik. Bez commit() stary plik zostaje, a .tmp znika.', hint: 'W close() najpierw zamknij zapis, bo na Windows otwartego pliku nie da się przenieść.', solution: imp(...F, 'io.BufferedWriter', 'nio.file.StandardCopyOption') + `static class SafeWriter implements AutoCloseable {
    private final Path target, temp;
    private final BufferedWriter writer;
    private boolean committed;

    SafeWriter(Path target) throws IOException {
        this.target = target;
        this.temp = target.resolveSibling(target.getFileName() + ".tmp");
        this.writer = Files.newBufferedWriter(temp);
    }

    void write(String text) throws IOException {
        writer.write(text);
    }

    void commit() {
        committed = true;
    }

    @Override
    public void close() throws IOException {
        try {
            writer.close();
            if (committed) Files.move(temp, target, StandardCopyOption.REPLACE_EXISTING);
        } finally {
            Files.deleteIfExists(temp); // po przeniesieniu już go nie ma
        }
    }
}

` + main(`Path file = Files.createTempFile("zad", ".txt");
Files.writeString(file, "stare");
try (SafeWriter writer = new SafeWriter(file)) {
    writer.write("połowa nowego");
    throw new IllegalStateException("awaria");
} catch (IllegalStateException e) {
    System.out.println(Files.readString(file)); // stare
}
try (SafeWriter writer = new SafeWriter(file)) {
    writer.write("nowe");
    writer.commit();
}
System.out.println(Files.readString(file)); // nowe
System.out.println(Files.exists(file.resolveSibling(file.getFileName() + ".tmp"))); // false
Files.delete(file);`, IO) },
    29: { prompt: 'Odtwórz ręcznie działanie try ( ... ): run(zasoby, praca) wykonuje pracę, zamyka zasoby od ostatniego i nie gubi żadnego wyjątku.', hint: 'Zapamiętaj pierwszy wyjątek jako główny. Każdy następny dołącz przez addSuppressed().', solution: imp('util.List') + RES + FAIL + `static void run(List<? extends AutoCloseable> resources, Runnable work) throws Exception {
    Exception main = null;
    try {
        work.run();
    } catch (RuntimeException e) {
        main = e;
    }
    for (int i = resources.size() - 1; i >= 0; i--) {
        try {
            resources.get(i).close();
        } catch (Exception e) {
            if (main == null) main = e;
            else main.addSuppressed(e);
        }
    }
    if (main != null) throw main;
}

static void show(Runnable work) {
    try {
        run(List.of(new Resource("A"), new Failing("B"), new Failing("C")), work);
    } catch (Exception e) {
        System.out.println(e.getMessage() + ", dołączonych: " + e.getSuppressed().length);
    }
}

` + main(`show(() -> { throw new IllegalStateException("praca"); }); // praca, dołączonych: 2
show(() -> System.out.println("praca się udała"));          // zamykanie C, dołączonych: 1`) },
    30: { prompt: 'Napisz kopiowanie z raportem: ile wierszy przepisano, jaki był główny wyjątek i jakie dołączone. Sprawdź trzy przypadki: sukces, błąd przy zamykaniu zapisu, błąd w pracy i przy zamykaniu.', hint: 'Zapis opakuj we własną klasę, która najpierw zamyka plik, a potem na żądanie rzuca wyjątek. Błąd zamykania też oznacza porażkę.', solution: imp(...RW, 'util.List') + `static class TestWriter implements AutoCloseable {
    private final BufferedWriter writer;
    private final boolean failOnClose;

    TestWriter(Path file, boolean failOnClose) throws IOException {
        this.writer = Files.newBufferedWriter(file);
        this.failOnClose = failOnClose;
    }

    void line(String text) throws IOException {
        writer.write(text);
        writer.newLine();
    }

    @Override
    public void close() throws IOException {
        writer.close();
        if (failOnClose) throw new IOException("błąd zamykania");
    }
}

static String copy(Path source, Path target, boolean failOnClose) {
    int copied = 0;
    try (BufferedReader reader = Files.newBufferedReader(source);
         TestWriter writer = new TestWriter(target, failOnClose)) {
        String line;
        while ((line = reader.readLine()) != null) {
            if (line.isBlank()) throw new IllegalStateException("pusty wiersz");
            writer.line(line);
            copied++;
        }
    } catch (IOException | IllegalStateException e) {
        StringBuilder report = new StringBuilder("porażka po " + copied + ": " + e.getMessage());
        for (Throwable t : e.getSuppressed()) report.append(" + ").append(t.getMessage());
        return report.toString();
    }
    return "sukces: " + copied;
}

` + main(`Path source = Files.createTempFile("zad", ".txt"), target = Files.createTempFile("zad", ".txt");
Files.write(source, List.of("a", "b", "c"));
System.out.println(copy(source, target, false)); // sukces: 3
System.out.println(copy(source, target, true));  // porażka po 3: błąd zamykania
Files.write(source, List.of("a", " ", "c"));
System.out.println(copy(source, target, true));  // porażka po 1: pusty wiersz + błąd zamykania
Files.delete(source);
Files.delete(target);`, IO) },
  },
  quiz: {
    1: Q('D', 'Co robi try z nawiasem, np. try (var r = ...) { }?', ['Powtarza kod, gdy poleci wyjątek', 'Przyspiesza odczyt pliku', 'Ukrywa wyjątki', 'Sam zamyka to, co w nawiasie'], 'Wyjątek nadal leci dalej. Zmienia się tylko to, że nic nie zostaje otwarte.'),
    2: Q('A', 'Jakie obiekty mogą stać w nawiasie try?', ['Implementujące AutoCloseable', 'Każdy, byle był final', 'Tylko pliki i katalogi', 'Tylko klasy z metodą open()'], 'Java musi wiedzieć, że jest close(). Dla String kompilator zgłosi błąd.'),
    3: Q('B', 'Jaką metodę wymusza AutoCloseable?', ['finalize()', 'close()', 'open()', 'dispose()'], 'Jedną, bez argumentów i bez wyniku. Reszta klasy zależy od ciebie.'),
    4: Q('B', 'W bloku try ( ... ) robisz return. Czy zasób zostanie zamknięty?', ['Nie, metoda już się skończyła', 'Tak, zanim metoda odda wynik', 'Tylko gdy jest finally', 'Tylko dla plików'], 'Zamykanie następuje przy każdym wyjściu z bloku.'),
    5: Q('C', 'Czym jest Closeable wobec AutoCloseable?', ['Tym samym', 'Jego starszą nazwą', 'Jego odmianą dla wejścia i wyjścia', 'Klasą, a nie interfejsem'], 'Każdy Closeable jest też AutoCloseable, więc pasuje do nawiasu try.'),
    6: Q('D', 'Jaki wyjątek może rzucić close() w klasie z Closeable?', ['Dowolny Exception', 'Żaden', 'Tylko SQLException', 'IOException albo niesprawdzany'], 'Napisanie throws Exception się nie skompiluje. AutoCloseable na to pozwala.'),
    7: Q('B', 'Czy BufferedReader można dać do nawiasu try?', ['Nie, trzeba go opakować', 'Tak, tak jak każdy strumień', 'Tylko z finally', 'Tylko w Javie 21'], 'Wszystkie klasy do czytania i pisania w java.io implementują Closeable.'),
    8: Q('C', 'Który zapis jest poprawny?', ['try { new Zasob() }', 'try [Zasob z = new Zasob()] { }', 'try (Zasob z = new Zasob()) { }', 'try (new Zasob()) { }'], 'W nawiasie musi być zmienna. Samo new Zasob() się nie skompiluje.'),
    9: Q('A', 'Klasa implementuje AutoCloseable, ale napisałeś void close() bez public. Co się stanie?', ['Błąd kompilacji', 'Zadziała w tym samym pakiecie', 'close() nie zostanie wywołane', 'Wyjątek po uruchomieniu'], 'Metody interfejsu są publiczne i nie wolno zmniejszyć ich widoczności.'),
    10: Q('B', 'Czy try ( ... ) może być bez catch i bez finally?', ['Nie, wymaga catch', 'Tak', 'Nie, wymaga finally', 'Tylko z jednym zasobem'], 'Zwykłe try musi mieć jedno z nich, a to z nawiasem już nie.'),
    11: Q('D', 'try (A a = ...; B b = ...; C c = ...). Co otworzy się pierwsze?', ['c', 'Wszystkie naraz', 'b', 'a'], 'Otwieranie idzie od lewej, więc b może skorzystać z gotowego a.'),
    12: Q('D', 'Co wypisze:', ['+A +B -A -B', '+B +A -A -B', '+A -A +B -B', '+A +B -B -A'], 'Otwieranie w kolejności zapisu, a zamykanie od ostatniego.', M(LAMPA, 'try (Lampa a = new Lampa("A"); Lampa b = new Lampa("B")) {\n}')),
    13: Q('D', 'Czemu zamyka się od ostatniego zasobu?', ['Tak jest szybciej', 'Bo ostatni zajmuje najwięcej pamięci', 'Bez powodu', 'Bo późniejszy może używać wcześniejszego'], 'Bufor musi jeszcze przekazać dane do pliku, zanim plik się zamknie.'),
    14: Q('D', 'Otwierasz A, B i C, a konstruktor B rzuca wyjątek. Co zostanie zamknięte?', ['Nic', 'A, B i C', 'B', 'Tylko A'], 'B nie powstał, a do C nie doszło. Blok w ogóle się nie wykona.'),
    15: Q('C', 'Co wypisze:', ['+A praca', '+A praca -A koniec', '+A praca -A', 'praca +A -A'], 'Wyjątku nie ma, więc po bloku zasób się zamyka i program się kończy.', M(LAMPA, 'try (Lampa a = new Lampa("A")) {\n    System.out.print("praca ");\n}')),
    16: Q('C', 'Czym rozdzielisz dwa zasoby w nawiasie?', ['Przecinkiem', 'Słowem and', 'Średnikiem', 'Dwukropkiem'], 'Tak samo jak części w nagłówku pętli for.'),
    17: Q('C', 'Kiedy powstają zasoby z nawiasu?', ['Przy pierwszym użyciu', 'Razem z obiektem klasy', 'Przed wejściem do bloku', 'Po zakończeniu bloku'], 'Gdy blok się zaczyna, wszystkie są już gotowe.'),
    18: Q('A', 'Czy drugi zasób może korzystać z pierwszego?', ['Tak, pierwszy już istnieje', 'Nie, powstają naraz', 'Tylko przez pole klasy', 'Tylko po rzutowaniu'], 'Np. try (var in = ...; var r = new BufferedReader(new InputStreamReader(in))).'),
    19: Q('C', 'Zamykanie drugiego z trzech zasobów rzuca wyjątek. Co z pierwszym?', ['Zostanie otwarty', 'Zależy od catch', 'I tak zostanie zamknięty', 'Zamknie się po restarcie'], 'Java próbuje zamknąć każdy, a wyjątek rzuca dopiero po wszystkich.'),
    20: Q('C', 'Zagnieżdżasz trzy ręczne try z finally. W jakiej kolejności zamkną się zasoby?', ['Od zewnętrznego', 'Losowo', 'Od wewnętrznego', 'Wszystkie naraz'], 'Tak samo jak w try ( ... ), tylko kodu jest kilka razy więcej.'),
    21: Q('C', 'Co wypisze:', ['zamykanie', 'praca zamykanie', 'praca', 'nic'], 'Główny jest wyjątek z bloku. Ten z close() jest dołączony i trzeba po niego sięgnąć.', M(PSUJA, 'try (Psuja p = new Psuja()) {\n    throw new RuntimeException("praca");\n} catch (RuntimeException e) {\n    System.out.println(e.getMessage());\n}')),
    22: Q('D', 'Jak odczytać wyjątki dołączone przy zamykaniu?', ['getCause()', 'getMessage()', 'getStackTrace()', 'getSuppressed()'], 'Suppressed znaczy „stłumione”: nie poleciały same, ale nie zginęły.'),
    23: Q('B', 'e.getSuppressed() i nic nie dołączono. Co dostaniesz?', ['null', 'Pustą tablicę', 'Wyjątek', 'Tablicę z e'], 'Możesz od razu użyć pętli for, bez sprawdzania null.'),
    24: Q('A', 'Czym różni się getCause() od getSuppressed()?', ['Przyczyna kontra dodatkowy błąd', 'Niczym', 'Jedno działa tylko dla IOException', 'Pierwsze zwraca tablicę'], 'Przyczyna jest jedna i wyjaśnia, skąd wziął się wyjątek. Dołączone zdarzyły się obok, przy sprzątaniu.'),
    25: Q('A', 'Zamykasz listę zasobów w pętli i zawiodły dwa. Jak nie zgubić drugiego wyjątku?', ['pierwszy.addSuppressed(drugi)', 'Wypisać drugi i zapomnieć', 'throw pierwszy, drugi', 'pierwszy = drugi'], 'To ta sama metoda, której używa try ( ... ).'),
    26: Q('A', 'Praca rzuciła wyjątek, a w finally zawiodło close(). Co zobaczy wywołujący?', ['Tylko błąd z close()', 'Oba błędy', 'Tylko błąd z pracy', 'Nic'], 'Nowy wyjątek zastępuje poprzedni. Prawdziwej przyczyny nie ma nawet w logach.'),
    27: Q('B', 'Co wypisze:', ['0', '1', '2', 'wyjątek'], 'Wyjątek z close() został dołączony do tego z pracy.', M(PSUJA, 'try (Psuja p = new Psuja()) {\n    throw new RuntimeException("praca");\n} catch (RuntimeException e) {\n    System.out.println(e.getSuppressed().length);\n}')),
    28: Q('D', 'Blok rzucił wyjątek, a zamykanie zawiodło w trzech zasobach. Ile będzie dołączonych?', ['0', '1', '4', '3'], 'Pierwszy na liście jest błąd zasobu zamykanego najwcześniej, czyli ostatniego.'),
    29: Q('A', 'Co wypisze:', ['praca zamykanie', 'praca', 'zamykanie', 'praca 0'], 'Praca się udała, ale zamknięcie nie. To jedyny wyjątek, więc trafia do catch.', M(PSUJA, 'try (Psuja p = new Psuja()) {\n    System.out.print("praca ");\n} catch (IllegalStateException e) {\n    System.out.println(e.getMessage());\n}')),
    30: Q('A', 'Przeglądasz log błędu. Po czym poznasz wyjątek z zamykania?', ['Po słowie Suppressed', 'Po słowie Closed', 'Po słowie Caused by', 'Nie widać go'], 'Caused by oznacza przyczynę. Oba mogą wystąpić w jednym logu.'),
    31: Q('B', 'Masz już zmienną r z otwartym zasobem. Co wpiszesz w nawiasie w Javie 9+?', ['try (new r)', 'try (r)', 'try (r.close())', 'try r'], 'Wcześniej trzeba było zapisać go do nowej zmiennej: try (var r2 = r).'),
    32: Q('C', 'Resource r = new Resource(); r = new Resource(); try (r) { }. Co się stanie?', ['Zamkną się oba', 'Zamknie się pierwszy', 'Błąd kompilacji', 'Wyjątek po uruchomieniu'], 'Zmienna w nawiasie nie może być zmieniana. I dobrze: pierwszy obiekt i tak zostałby otwarty.'),
    33: Q('A', 'W bloku try (var r = ...) próbujesz przypisać r = null. Co się stanie?', ['Błąd kompilacji', 'Zasób się nie zamknie', 'NullPointerException', 'Nic'], 'Zmienna z nawiasu jest automatycznie final.'),
    34: Q('C', 'Co trzeba sprawdzić w ręcznym finally, a w try ( ... ) nie?', ['Rozmiar pliku', 'Wersję Javy', 'Czy zasób nie jest null', 'Czy był return'], 'Gdy otwarcie się nie uda, zmienna zostaje null i close() rzuciłoby kolejny wyjątek.'),
    35: Q('C', 'Do czego nadal przydaje się zwykłe finally?', ['Do niczego', 'Do zamykania plików', 'Do zwolnienia blokady', 'Do łapania wyjątków'], 'Np. lock.unlock(). Blokada nie ma metody close(), więc nie pasuje do nawiasu.'),
    36: Q('B', 'W finally wywołujesz r.close(), a otwarcie się nie udało. Czego brakuje?', ['catch', 'Warunku r != null', 'Drugiego close()', 'return'], 'Bez niego NullPointerException przykryje prawdziwy błąd otwarcia.'),
    37: Q('B', 'Czy try ( ... ) może mieć jednocześnie catch i finally?', ['Nie, tylko jedno', 'Tak', 'Tylko catch', 'Tylko finally'], 'Działają jak zwykle, tyle że już po zamknięciu zasobów.'),
    38: Q('D', 'Co wypisze:', ['+A catch -A finally', '+A catch finally -A', '+A finally -A catch', '+A -A catch finally'], 'Najpierw zamykanie, potem obsługa błędu, a finally na końcu.', M(LAMPA, 'try (Lampa a = new Lampa("A")) {\n    throw new RuntimeException();\n} catch (RuntimeException e) {\n    System.out.print("catch ");\n} finally {\n    System.out.print("finally");\n}')),
    39: Q('B', 'Chcesz w catch wypisać coś przez zasób z nawiasu. Co się stanie?', ['Zadziała', 'Błąd kompilacji', 'NullPointerException', 'Zasób otworzy się ponownie'], 'Zmienna istnieje tylko w bloku try. Zasób i tak jest już zamknięty.'),
    40: Q('B', 'Metoda dostała otwarty strumień jako parametr. Czy zamykać go przez try (strumien)?', ['Tak, zawsze', 'Zwykle nie, zrobi to ten, kto otworzył', 'Nie da się', 'Tak, ale dwa razy'], 'Wywołujący mógł chcieć czytać dalej. Dostałby wyjątek „Stream closed”.'),
    41: Q('D', 'Twoje close() nic nie rzuca. Czy pisać throws Exception?', ['Tak, wymaga tego interfejs', 'Tak, inaczej się nie skompiluje', 'Bez różnicy', 'Nie, można je pominąć'], 'Inaczej każdy użytkownik klasy musiałby łapać wyjątek, który się nie zdarza.'),
    42: Q('D', 'try (AutoCloseable c = ...) { } się nie kompiluje, a z własną klasą działa. Czemu?', ['AutoCloseable nie ma close()', 'Brakuje średnika', 'Interfejsu nie wolno tam dać', 'close() z interfejsu może rzucić Exception'], 'Liczy się typ zmiennej. Własna klasa może obiecać, że nic nie rzuci.'),
    43: Q('B', 'Co powinno zrobić close(), gdy zapis danych na dysk się nie udał?', ['Nic', 'Rzucić wyjątek', 'Zwrócić false', 'Zakończyć program'], 'Inaczej program zgłosi sukces, a w pliku będzie brakować końcówki.'),
    44: Q('B', 'Klasa Transaction wycofuje zmiany, jeśli nie wywołano commit(). Gdzie wołać commit()?', ['Na początku bloku', 'Na samym końcu bloku', 'W finally', 'W catch'], 'Wyjątek po drodze pominie tę linię i zmiany zostaną wycofane.'),
    45: Q('D', 'Czemu pisać najpierw do pliku .tmp, a dopiero potem zamieniać nim właściwy?', ['Tak jest szybciej', 'Java nie pisze do istniejących plików', 'Pliki .tmp są mniejsze', 'Błąd w połowie nie zepsuje starego'], 'Właściwy plik zmienia się dopiero, gdy nowy jest gotowy.'),
    46: Q('A', 'Zapis do pliku .tmp przerwał wyjątek. Co zrobić z plikiem .tmp?', ['Usunąć', 'Zmienić na właściwy', 'Zostawić na stałe', 'Opróżnić i zostawić'], 'Najlepiej zrobi to close(), gdy zobaczy, że nie było commit().'),
    47: Q('D', 'Zamykasz ręcznie listę zasobów. Od którego zacząć?', ['Od pierwszego', 'Od dowolnego', 'Od największego', 'Od ostatniego'], 'Tak jak robi to try ( ... ). Późniejsze mogą zależeć od wcześniejszych.'),
    48: Q('D', 'W pętli zamykającej zasoby jeden rzuca wyjątek i pętla się kończy. Co jest nie tak?', ['Nic', 'Pętla jest za krótka', 'Brakuje return', 'Pozostałe zostaną otwarte'], 'Każde close() daj do osobnego try, a wyjątki zbieraj.'),
    49: Q('D', 'Blok i close() rzucają ten sam obiekt wyjątku. Co się stanie?', ['Wyjątek poleci raz', 'Poleci dwa razy', 'Nic', 'IllegalArgumentException'], 'Wyjątku nie można dołączyć do niego samego. W close() twórz nowy.'),
    50: Q('A', 'Czy klasa z AutoCloseable może mieć inne metody?', ['Tak, dowolne', 'Nie, tylko close()', 'Tylko statyczne', 'Najwyżej jedną'], 'Interfejs wymaga close(), a do pracy zwykle potrzebujesz jeszcze innych.'),
    51: Q('B', 'Zasób zapisuje czas trwania przy zamknięciu. Co zyskujesz?', ['Szybszy program', 'Pomiar także po wyjątku', 'Mniejszy log', 'Brak wyjątków'], 'Zapis na końcu bloku zostałby pominięty, gdyby coś się nie udało.'),
    52: Q('D', 'Twoja klasa trzyma w polu otwarty plik. Co powinna zrobić?', ['Nic, zamknie się sam', 'Zamknąć go w konstruktorze', 'Oddać go przez getter', 'Mieć close(), które go zamknie'], 'Wtedy użytkownik klasy zamyka ją przez try ( ... ), a ona swój plik.'),
    53: Q('A', 'Czemu countLines(plik) powinno samo otwierać i zamykać plik?', ['Wywołujący nie musi o tym pamiętać', 'Tak jest szybciej', 'Ścieżki nie da się otworzyć w innej metodzie', 'Żeby plik był mniejszy'], 'Dostaje ścieżkę, a oddaje liczbę. Nic otwartego nie wychodzi na zewnątrz.'),
    54: Q('A', 'Nie wiadomo z góry, ile plików trzeba otworzyć. Jak je zamknąć?', ['Listą zasobów zamykaną w jednym close()', 'Jednym nawiasem z pętlą', 'Zostawić otwarte', 'Zamknąć tylko ostatni'], 'Taka klasa sama jest AutoCloseable, więc możesz ją dać do nawiasu.'),
    55: Q('B', 'Czy w nawiasie try można dać listę plików, np. try (lista)?', ['Tak', 'Nie, List nie jest AutoCloseable', 'Tak, od Javy 9', 'Tak, jeśli jest final'], 'Lista nie wie, że jej elementy trzeba zamykać.'),
    56: Q('C', 'try (var a = otworz1(); var b = otworz2(a)). Czemu to lepsze niż otworz2(otworz1())?', ['Jest krótsze', 'Jest szybsze', 'Gdy otworz2 zawiedzie, a się zamknie', 'Nie potrzebuje średnika'], 'W wersji zagnieżdżonej pierwszy zasób nie ma zmiennej, więc nikt go nie zamknie.'),
    57: Q('D', 'Program działa dobrze, a po kilku dniach rzuca „Too many open files”. Co podejrzewać?', ['Za mało pamięci w komputerze', 'Za duży plik', 'Złe kodowanie', 'Gdzieś brakuje zamykania'], 'System ma limit otwartych plików. Każde wywołanie bez close() zużywa jedno miejsce.'),
    58: Q('A', 'conn.close() na połączeniu z puli. Co zwykle się dzieje?', ['Wraca do puli', 'Znika na zawsze', 'Zamyka się cała pula', 'Kasuje dane w bazie'], 'Otwieranie nowego jest wolne, więc pula podaje to samo następnemu.'),
    59: Q('B', 'Zapominasz oddawać połączenia do puli. Jaki będzie skutek?', ['Szybszy program', 'Program w końcu zawiśnie, czekając na wolne', 'Pula sama urośnie bez granic', 'Dane znikną'], 'Pula ma określony rozmiar. Gdy wszystko jest zajęte, następni czekają.'),
    60: Q('A', 'Co wypisze:', ['praca sprzątam', 'sprzątam praca', 'praca', 'nie skompiluje się'], 'AutoCloseable ma jedną metodę, więc można podać lambdę. Wykona się przy wyjściu z bloku.', M('', 'try (AutoCloseable c = () -> System.out.print("sprzątam")) {\n    System.out.print("praca ");\n}')),
    61: Q('C', 'Zapisujesz 5 wierszy, a przy trzecim leci wyjątek. Co będzie w pliku po try ( ... )?', ['Nic', 'Pięć wierszy', 'Dwa pierwsze wiersze', 'Połowa każdego wiersza'], 'close() zapisuje to, co było w buforze. Niczego nie cofa.'),
    62: Q('C', 'Czy try ( ... ) usunie niepełny plik po wyjątku?', ['Tak', 'Tak, jeśli jest finally', 'Nie, trzeba to zrobić samemu', 'Tylko na Linuksie'], 'Zamyka, a nie wycofuje. Usuń plik w catch albo pisz do pliku .tmp.'),
    63: Q('A', 'Import przerwał się w połowie. Co warto podać użytkownikowi?', ['Ile wierszy się udało i gdzie był błąd', 'Tylko „błąd”', 'Nic', 'Pełny stos wywołań i kod programu'], 'Wtedy wie, co poprawić i od którego miejsca zacząć ponownie.'),
    64: Q('D', 'W pętli przetwarzasz 100 plików. Gdzie dać catch, żeby jeden zły nie przerwał reszty?', ['Za pętlą', 'W innej klasie', 'Nigdzie', 'W środku pętli'], 'Jeden błąd za pętlą kończy całą pracę. W środku tylko ten jeden plik.'),
    65: Q('C', 'Jak w teście sprawdzić, że zasób się zamyka także po wyjątku?', ['Przeczytać kod', 'Zmierzyć czas', 'Policzyć otwarcia i zamknięcia', 'Uruchomić go raz'], 'Po rzuceniu wyjątku w bloku licznik otwartych powinien wynosić 0.'),
    66: Q('A', 'Konstruktor twojej klasy otwiera plik, a potem rzuca wyjątek. Co z plikiem?', ['Zostaje otwarty', 'Zamknie go try ( ... )', 'Zamknie go catch', 'Zniknie'], 'Obiekt nie powstał, więc nie ma na czym wywołać close(). Zamknij plik w samym konstruktorze.'),
    67: Q('C', 'Przelew: zdejmij z konta A, dodaj do B. Czy try ( ... ) zapewni „wszystko albo nic”?', ['Tak', 'Tak, z finally', 'Nie, do tego służy transakcja', 'Tak, od Javy 9'], 'Samo zamknięcie nie cofnie pierwszego kroku.'),
    68: Q('D', 'close() zapisu rzuciło wyjątek, a wszystkie wiersze były przetworzone. Czy to sukces?', ['Tak, bo close() nie ma wpływu na treść', 'Tak, praca się skończyła', 'Zależy od systemu', 'Nie, końcówka mogła się nie zapisać'], 'Przy zamykaniu zapisuje się bufor. Tu wychodzi na jaw np. pełny dysk.'),
    69: Q('B', 'Blok try ( ... ) w środku drugiego. Kiedy zamknie się zasób wewnętrzny?', ['Razem z zewnętrznym', 'Przy wyjściu z wewnętrznego', 'Na końcu programu', 'Po zewnętrznym'], 'Każdy blok pilnuje tylko swoich zasobów.'),
    70: Q('A', 'Który test zasobu jest najczęściej pomijany?', ['Błąd w trakcie zamykania', 'Zwykłe użycie', 'Jeden zasób', 'Pusty blok'], 'A właśnie wtedy wyjątki najłatwiej się gubią.'),
    71: Q('B', 'Ktoś woła close() ręcznie, a potem robi to jeszcze try. Jak ma działać twoja klasa?', ['Rzucić wyjątek', 'Za drugim razem nic nie robić', 'Otworzyć się ponownie', 'Zakończyć program'], 'Wystarczy pole boolean closed. Interfejs Closeable wprost tego wymaga.'),
    72: Q('B', 'reader.close(); reader.close(); Co zrobi drugie wywołanie?', ['Wyjątek', 'Nic', 'Otworzy plik', 'Usunie plik'], 'Za to readLine() po zamknięciu rzuci IOException „Stream closed”.'),
    73: Q('C', 'Co wypisze:', ['+A -A', '-A +A -A', '+A -A -A', '+A'], 'Raz ręcznie i raz automatycznie. try nie sprawdza, czy zasób jest już zamknięty.', M(LAMPA, 'try (Lampa a = new Lampa("A")) {\n    a.close();\n}')),
    74: Q('A', 'try (Zasob z = znajdz()) i znajdz() zwraca null. Co się stanie?', ['Blok się wykona, close() pominięte', 'NullPointerException od razu', 'Błąd kompilacji', 'Blok zostanie pominięty'], 'Wyjątek poleci dopiero, gdy w bloku użyjesz z.'),
    75: Q('C', 'Strumień z Files.lines() zwracasz z metody, w której był w nawiasie try. Co się stanie u wywołującego?', ['Wszystko działa', 'Dostanie null', 'Wyjątek, bo jest już zamknięty', 'Plik się usunie'], 'Zwróć gotową listę przez toList() albo niech nawias będzie u wywołującego.'),
    76: Q('A', 'Zasób jest potrzebny, ale nie używasz zmiennej w bloku. Co pozwala napisać Java 22+?', ['try (var _ = new Lampa())', 'try (new Lampa())', 'try (Lampa)', 'try (void)'], 'Podkreślenie mówi: zmienna jest konieczna, ale nieużywana.'),
    77: Q('D', 'Czy klasa zagnieżdżona może być w nawiasie try?', ['Nie', 'Tylko publiczna', 'Tylko abstrakcyjna', 'Tak, jeśli ma AutoCloseable'], 'Miejsce, w którym zapisano klasę, nie ma tu znaczenia.'),
    78: Q('B', 'Chcesz na końcu bloku przywrócić ustawienie, bez pisania klasy. Co dać w nawiasie?', ['Runnable', 'AutoCloseable z lambdą', 'String', 'int'], 'AutoCloseable c = () -> przywroc(); Obsłuż jeszcze Exception, bo tak ma interfejs.'),
    79: Q('C', 'Lambda jako zasób ma użyć zmiennej z metody. Jaki jest warunek?', ['Zmienna musi być statyczna', 'Zmienna musi być typu int', 'Zmienna nie może być zmieniana', 'Nie ma żadnego'], 'To zwykła zasada lambd, tak samo jak przy stream().map().'),
    80: Q('B', 'Kiedy zamiast lambdy lepsza jest własna klasa z close()?', ['Zawsze', 'Gdy potrzebne są też inne metody', 'Gdy close() jest krótkie', 'Nigdy'], 'Lambda daje tylko zamykanie. Metod read() czy commit() już nie dodasz.'),
    81: Q('C', 'Zapisujesz przez BufferedWriter i nie zamykasz go. Program się kończy. Co jest w pliku?', ['Wszystko', 'Zawsze połowa', 'Może brakować końcówki albo całości', 'Znak końca pliku'], 'Bufor nie zapisze się sam. Małe pliki bywają wtedy zupełnie puste.'),
    82: Q('C', 'W bloku try ( ... ) wołasz System.exit(0). Czy zasób się zamknie?', ['Tak', 'Tak, po sekundzie', 'Nie, program kończy się od razu', 'Tylko plik'], 'finally też się nie wykona. Lepiej wyjść z metody przez return albo wyjątek.'),
    83: Q('D', 'Obiekt z otwartym plikiem nie jest już używany. Czy Java sama go zamknie?', ['Tak, od razu', 'Tak, po minucie', 'Tak, przy następnym odczycie', 'Nie ma na to gwarancji'], 'Odśmiecanie zwalnia pamięć, i to nie wiadomo kiedy. Zamykanie to twoje zadanie.'),
    84: Q('D', 'Czemu nie zamykać plików w metodzie finalize()?', ['Jest prywatna', 'Działa za szybko', 'Nie ma w niej dostępu do pól', 'Może nie zostać wywołana'], 'Jest też oznaczona do usunięcia z Javy. Używaj close() i try ( ... ).'),
    85: Q('C', 'Files.delete(plik) na Windows zgłasza, że plik jest używany. Co sprawdzić?', ['Rozmiar pliku', 'Kodowanie', 'Czy twój program go zamknął', 'Wersję Javy'], 'Często winny jest strumień bez try, np. Files.lines() albo Files.list().'),
    86: Q('A', 'Co poza plikami daje się do nawiasu try?', ['Połączenie z bazą danych', 'Zwykłą listę', 'Liczbę', 'Klasę Math'], 'Connection, Statement i ResultSet są AutoCloseable. Każde trzeba zamknąć.'),
    87: Q('A', 'try (Connection c = ...; Statement s = ...; ResultSet r = ...). Co zamknie się pierwsze?', ['Wynik zapytania r', 'Połączenie c', 'Zapytanie s', 'Wszystkie naraz'], 'Potem s, a połączenie na końcu. Odwrotna kolejność mogłaby odciąć działające zapytanie.'),
    88: Q('C', 'Która lista wymaga zamknięcia?', ['List.of("a")', 'new ArrayList<>()', 'Żadna z podanych', 'Arrays.asList("a")'], 'Listy zajmują tylko pamięć, a tę Java zwalnia sama.'),
    89: Q('A', 'Edytor podkreśla: „resource leak”. Co to znaczy?', ['Coś może zostać otwarte', 'Program zużywa prąd', 'Plik jest za duży', 'Brakuje importu'], 'Leak to wyciek. Najczęściej wystarczy przenieść otwarcie do nawiasu try.'),
    90: Q('B', 'Strumień z listy: lista.stream(). Czy dawać go do nawiasu try?', ['Tak, zawsze', 'Nie trzeba, nie trzyma pliku', 'Tak, inaczej wyjątek', 'Nie da się'], 'Zamykać trzeba strumienie z plików: Files.lines(), Files.list() i Files.walk().'),
    91: Q('B', 'Co wypisze:', ['+A 5 -A', '+A -A 5', '+A 5', '5 +A -A'], 'Wynik jest już policzony, ale metoda odda go dopiero po zamknięciu zasobu.', M(LAMPA + '\n\nclass Praca {\n    static int licz() {\n        try (Lampa a = new Lampa("A")) {\n            return 5;\n        }\n    }\n}', 'System.out.println(Praca.licz());')),
    92: Q('A', 'Czego try ( ... ) za ciebie nie zrobi?', ['Nie cofnie zapisanych zmian', 'Nie zamknie zasobu po return', 'Nie zamknie dwóch zasobów', 'Nie zamknie po wyjątku'], 'Trzy ostatnie rzeczy to właśnie jego praca.'),
    93: Q('B', 'finally { return 0; } w metodzie, która rzuciła wyjątek. Co się stanie?', ['Wyjątek poleci dalej', 'Wyjątek zniknie', 'Błąd kompilacji', 'Metoda zwróci null'], 'return w finally kończy metodę normalnie. Kompilator najwyżej ostrzeże.'),
    94: Q('D', 'Blokada Lock ma lock() i unlock(), ale nie close(). Jak ją zwolnić?', ['try (lock)', 'Tylko w catch', 'Wcale, zwolni się sama', 'unlock() w finally'], 'Samo lock() wywołaj przed try, żeby nie zwalniać blokady, której nie masz.'),
    95: Q('D', 'W logu jest tylko „Stream closed”, a program ma ręczne finally. Czemu to może mylić?', ['To zawsze oznacza błąd połączenia', 'Log jest za krótki', 'Plik jest pusty', 'Pierwszy błąd mógł zostać przykryty'], 'Zamień finally na try ( ... ) i zobaczysz prawdziwą przyczynę.'),
    96: Q('A', 'catch jest pusty, a błąd zamykania zginął. Czy to wina try ( ... )?', ['Nie, pusty catch gubi każdy błąd', 'Tak', 'Tak, przy dwóch zasobach', 'Tak, w starszej Javie'], 'Wypisz przynajmniej e. Dołączone wyjątki pojawią się razem z nim.'),
    97: Q('C', 'new BufferedReader(new FileReader("a.txt")) w nawiasie. Ile razy trzeba wołać close()?', ['Dwa razy', 'Ani razu nie zadziała', 'Raz, na zewnętrznym', 'Trzy razy'], 'BufferedReader zamyka też to, co ma w środku. Robi to za ciebie try.'),
    98: Q('B', 'Najpierw zapisujesz plik, potem go czytasz. Jeden nawias czy dwa bloki?', ['Jeden nawias z oboma', 'Dwa osobne bloki', 'Bez różnicy', 'Bez try'], 'Przed odczytem zapis musi się zamknąć, inaczej dane mogą jeszcze być w buforze.'),
    99: Q('D', 'try (Scanner s = new Scanner(System.in)) w metodzie wołanej dwa razy. Co się stanie za drugim razem?', ['Zadziała tak samo jak za pierwszym razem', 'Wyczyści ekran', 'Błąd kompilacji', 'Nie odczyta nic, wejście jest zamknięte'], 'Zamknięcie Scannera zamyka też System.in, a ponownie go nie otworzysz.'),
    100: Q('C', 'Własna klasa trzyma połączenie. Który zestaw jest najlepszy?', ['open() i zaufanie do użytkownika', 'finalize()', 'AutoCloseable i bezpieczne drugie close()', 'Publiczne pole z połączeniem'], 'Użytkownik da ją do nawiasu, a podwójne zamknięcie niczego nie zepsuje.'),
  },
  grafiki: [
    { plik: 'q-po-wyjatku', pytania: [3, 38, 39, 91], svg: ['przeplyw', { title: 'Wyjątek w bloku try ( ... )',
      alt: 'Wyjątek, zamknięcie zasobów, catch, finally.',
      steps: [{ code: 'wyjątek', lines: ['reszta bloku', 'pominięta'], tone: 'no' }, { code: 'close()', lines: ['od ostatniego', 'zasobu'], tone: 'net' }, { code: 'catch', lines: ['zasobów już', 'nie widać'], tone: 'host' }, { code: 'finally', lines: ['zawsze', 'na końcu'], tone: 'vio' }],
      note: 'Przy return też najpierw jest close(), a potem powrót z metody.' }] },
    { plik: 'q-suppressed', pytania: [22, 24, 28, 30], svg: ['warstwy', { title: 'Co jest w złapanym wyjątku e?',
      alt: 'getMessage opis, getCause przyczyna, getSuppressed błędy z zamykania.',
      rows: [{ name: 'e.getMessage()', desc: 'co się nie udało w pracy', tag: 'opis', tone: 'host' }, { name: 'e.getCause()', desc: 'dlaczego, w logu: Caused by', tag: '1 albo null', tone: 'net' }, { name: 'e.getSuppressed()', desc: 'błędy z close(), w logu: Suppressed', tag: 'tablica', tone: 'vio' }], note: 'Kolejność w tablicy jest taka jak kolejność zamykania.' }] },
    { plik: 'q-otwieranie', pytania: [14, 56, 66], svg: ['warstwy', { title: 'Drugi zasób się nie otworzył. Co z pierwszym?',
      alt: 'Osobne zmienne: pierwszy zamknięty. Zagnieżdżone wywołanie: pierwszy zostaje otwarty.',
      rows: [{ name: 'a = f(); b = g(a)', desc: 'pierwszy ma swoją zmienną', tag: 'zamknięty', tone: 'ok' }, { name: 'b = g(f())', desc: 'pierwszy nie ma zmiennej', tag: 'otwarty!', tone: 'no' }], note: 'Każdemu zasobowi daj osobną zmienną w nawiasie.' }] },
    { plik: 'q-bufor', pytania: [61, 68, 81, 98], svg: ['przeplyw', { title: 'Kiedy tekst trafia do pliku?',
      alt: 'write zapisuje do bufora, close przenosi bufor do pliku, dopiero potem odczyt.',
      steps: [{ code: 'write()', lines: ['tekst jest', 'w buforze'], tone: 'host' }, { code: 'close()', lines: ['bufor idzie', 'do pliku'], tone: 'net' }, { code: 'plik', lines: ['teraz można', 'czytać'], tone: 'ok' }],
      note: 'Pełny dysk często wychodzi na jaw dopiero przy close().' }] },
    { plik: 'q-commit', pytania: [44, 46, 62, 67, 92], svg: ['warstwy', { title: 'Zapis przerwany w połowie',
      alt: 'try z nawiasem zostawia niepełny plik, usunięcie w catch nie zostawia nic, plik tmp z commit zostawia stary.',
      rows: [{ name: 'samo try ( ... )', desc: 'zapisane wiersze zostają', tag: 'niepełny plik', tone: 'no' }, { name: 'usunięcie w catch', desc: 'starej wersji też już nie ma', tag: 'brak pliku', tone: 'host' }, { name: '.tmp i commit()', desc: 'zamiana dopiero po sukcesie', tag: 'stary plik', tone: 'ok' }], note: 'Zamknięcie to nie cofnięcie zmian.' }] },
    { plik: 'q-kto-zamyka', pytania: [40, 52, 75, 90], svg: ['warstwy', { title: 'Czy to ja mam zamknąć?',
      alt: 'Otworzyłem w metodzie: tak. Dostałem parametr: zwykle nie. Trzymam w polu: w swoim close. Zwykła lista: nie.',
      rows: [{ name: 'otworzyłem w metodzie', desc: 'nawias try tutaj', tag: 'tak', tone: 'ok' }, { name: 'dostałem w parametrze', desc: 'zamknie ten, kto otworzył', tag: 'zwykle nie', tone: 'host' }, { name: 'trzymam w polu', desc: 'w close() mojej klasy', tag: 'tak', tone: 'ok' }, { name: 'lista, mapa', desc: 'to tylko pamięć', tag: 'nie', tone: 'net' }], note: 'Nie zwracaj z metody czegoś, co właśnie zamykasz.' }] },
  ],
};
