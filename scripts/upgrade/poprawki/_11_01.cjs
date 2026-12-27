// 11/01 Po co narzedzia budowania: prawdziwe bledy recznego budowania (nieaktualna klasa, wkopiowana stala, stary plik), kolejnosc, zasoby, jar, powtarzalnosc, na koncu male narzedzie
const { A, B, Q } = require('./_11_wspolne.cjs');
const SHOP = `static final String PRICE = "class Price { static int total(int one, int count) { return one * count; } }";
static final String MAIN = "class Main { public static void main(String[] args) { System.out.println(\\"razem \\" + Price.total(20, 3)); } }";

static Project shop() throws IOException { // Main korzysta z Price
    return new Project().write("src/Price.java", PRICE).write("src/Main.java", MAIN);
}

static String error(Result result) { // sama treść pierwszego błędu
    return result.text().lines().filter(line -> line.contains("error:") || line.contains("Error: ") || line.contains("Exception")).findFirst().orElse("brak błędu").replaceAll(".*error: ", "");
}

`;
const X = (body, dod = '', importy = []) => B(body, SHOP + dod, importy);
const ORDER = `static List<String> order(Map<String, List<String>> needs) { // najpierw to, czego inni potrzebują
    List<String> done = new ArrayList<>();
    for (String name : new TreeSet<>(needs.keySet())) visit(name, needs, done, new ArrayList<>());
    return done;
}

static void visit(String name, Map<String, List<String>> needs, List<String> done, List<String> path) {
    if (done.contains(name)) return;
    if (path.contains(name)) throw new IllegalStateException("koło: " + String.join(" → ", path) + " → " + name);
    path.add(name);
    for (String need : needs.getOrDefault(name, List.of())) visit(need, needs, done, path);
    path.removeLast();
    done.add(name);
}

`;
const TS = ['java.util.TreeSet', 'java.util.Map'];
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Program z trzech plików zbudujesz dwoma poleceniami. Prawdziwy sklep ma setki klas, dziesiątki bibliotek i testy, a budowanie musi wyjść tak samo na każdym komputerze. Zobaczysz, co psuje się przy budowaniu ręcznym i co robi za ciebie Ant, Maven i Gradle.' },
    { naglowek: 'Czym jest "build" i po co build tool', nowyNaglowek: 'Co to jest build?', tekst: '**Build** (budowanie) to droga od kodu `.java` do gotowego programu, zwykle pliku JAR.\n\n**Narzędzie budowania** czyta plik z opisem projektu i wykonuje kroki za ciebie: pobiera biblioteki, kompiluje, testuje i pakuje. Gdy jeden krok się nie uda, zatrzymuje resztę.' },
    { naglowek: 'Ręczny build jak gotowanie bez przepisu', nowyNaglowek: 'Jak przepis na ciasto', tekst: 'Babcia piecze „na oko” i zawsze wychodzi. Tobie nie wyjdzie, bo nikt nie zapisał, ile dała mąki. Narzędzie budowania to zapisany przepis: te same składniki, te same wersje i ta sama kolejność w każdej kuchni.' },
    { naglowek: 'Typowe etapy buildu', nowyNaglowek: 'Droga od kodu do programu', tekst: 'Każde narzędzie przechodzi przez podobne kroki:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'Kroki budowania',
      alt: 'Najpierw pobierane są biblioteki, potem kompilacja i kopiowanie zasobów, następnie testy, a na końcu pakowanie do JAR. Błąd w jednym kroku zatrzymuje następne.',
      steps: [{ code: 'biblioteki', lines: ['pobierz', 'podane wersje'], tone: 'net' }, { code: 'kompilacja', lines: ['.java → .class', 'i zasoby'], tone: 'net' }, { code: 'testy', lines: ['błąd zatrzymuje', 'dalsze kroki'], tone: 'host' }, { code: 'pakowanie', lines: ['klasy i zasoby', 'w jednym JAR'], tone: 'ok' }], note: 'Zepsuty kod nie dojdzie do pakowania.' }] } },
    { naglowek: 'Ręczny build 3 plików - kolejność ma znaczenie', nowyNaglowek: 'Praktyka: budowanie ręczne', tekst: 'Tyle trzeba wpisać dla małego programu bez bibliotek:', kod: `javac -d classes src/Price.java src/Main.java
copy src\\config.properties classes          # Linux i macOS: cp
jar --create --file app.jar --main-class Main -C classes .
java -jar app.jar` },
    { naglowek: 'Błąd przy złej kolejności kompilacji', nowyNaglowek: 'Praktyka: czy kolejność plików ma znaczenie?', tekst: 'Gdy podasz wszystkie pliki naraz, `javac` sam sobie poradzi. Kłopot jest wtedy, gdy kompilujesz je osobno:', kod: `javac -d classes src/Main.java src/Price.java   # dobrze, kolejność dowolna

javac -d classes src/Main.java                  # osobno, a Price jeszcze nie ma
# error: cannot find symbol
#   symbol: variable Price` },
    { naglowek: 'Jak rośnie problem wraz ze skalą projektu', nowyNaglowek: 'Najgorsze są ciche błędy', tekst: 'Błąd kompilacji widać od razu. Groźniejsze jest to, czego nie widać:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Poprawiasz jeden plik i kompilujesz tylko jego',
      alt: 'Zmiana typu metody daje NoSuchMethodError dopiero po uruchomieniu. Zmiana stałej daje starą wartość bez żadnego błędu. Usunięty plik nadal działa, bo została stara klasa.',
      tables: [{ name: 'co się stanie', cols: ['zmiana w Price', 'kompilacja', 'uruchomienie'], rows: [['int total → long total', 'bez błędu', 'NoSuchMethodError'], ['stała VAT = 8 → 23', 'bez błędu', 'nadal 8!'], ['plik usunięty', 'bez błędu', 'działa stara klasa']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'ok', '0,2': 'no', '1,2': 'no', '2,2': 'no' } }], note: 'Narzędzie wie, które klasy trzeba skompilować razem.' }] } },
    { naglowek: 'To nie jest problem trudności, tylko skali', nowyNaglowek: 'Chodzi o powtarzalność', tekst: 'Każdy krok z osobna jest łatwy. Trudno jest zrobić wszystkie, dobrze, dwadzieścia razy dziennie i na pięciu komputerach. Skrypt `.sh` rozwiązuje część kłopotu, ale nie pobierze bibliotek ich bibliotek i nie pominie niezmienionych kroków.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- **Maven**: plik `pom.xml`, stały układ katalogów. Bardzo częsty w firmach i w Springu.\n- **Gradle**: plik `build.gradle` lub `build.gradle.kts`. Częsty, a na Androidzie podstawowy.\n- **Ant**: plik `build.xml`, starsze systemy.\n- Serwer CI, np. GitHub Actions, woła te same polecenia co ty.\n- Rekrutacja: „co się dzieje po `mvn package`?”.' },
    { naglowek: 'Pułapka: "u mnie działa" bez build toola', nowyNaglowek: 'Pułapki', tekst: '- „Działa w IDE” to za mało. Budowanie ma działać też z terminala.\n- Biblioteka dodana ręcznie w ustawieniach IDE nie trafi do kolegi ani na serwer.\n- Stare pliki w katalogu wynikowym ukrywają usunięte klasy. Gdy wynik dziwi, wyczyść go.\n- Różne wersje JDK u ludzi w zespole.\n- Hasła wpisane w pliku budowania.' },
    { naglowek: 'Ręczne komendy zapisane tylko w pamięci/notatce', nowyNaglowek: 'Źle: instrukcja na karteczce', tekst: 'Która wersja biblioteki? Co, gdy testy się nie uda? Nikt nie wie:', kod: `# notatka z czatu, marzec
javac -cp lib/* -d classes src/*.java     # „lib weź od Marka”
java -cp classes Tests                    # błąd testu nikogo nie zatrzyma
jar --create --file app.jar -C classes .  # stare klasy też wejdą` },
    { naglowek: 'Poprawka: jeden przepis, jedna komenda', nowyNaglowek: 'Dobrze: opis w repozytorium', tekst: 'Plik projektu i narzędzie są w Git. Każdy wpisuje to samo:', kod: `git clone <adres-sklepu>
cd sklep
./mvnw clean package       # Maven, wersja zapisana w projekcie
# albo
./gradlew clean build      # Gradle` },
    { naglowek: 'Kiedy warto sięgnąć po build tool', nowyNaglowek: 'Kiedy użyć narzędzia?', tekst: '- Jeden plik do nauki: wystarczy `java Main.java`.\n- Pierwsza biblioteka albo pierwszy test: Maven lub Gradle.\n- Praca w zespole: zawsze.\n- Nowy projekt Spring: wygeneruj go na start.spring.io, a plik budowania dostaniesz gotowy.' },
    { naglowek: 'Podsumowanie', tekst: 'Budowanie to biblioteki, kompilacja, testy i pakowanie. Ręcznie łatwo o cichy błąd: starą klasę, inną wersję biblioteki, pominięty test. Narzędzie robi te kroki zawsze tak samo z pliku, który leży obok kodu.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Skompiluj dwie klasy i uruchom program prawdziwymi poleceniami.', hint: 'javac -d classes, potem java -cp classes.', solution: X(`try (Project project = shop()) {
    System.out.println("kompilacja, kod " + project.run("javac -d classes src/Price.java src/Main.java").code()); // 0 = udało się
    System.out.println(project.run("java -cp classes Main").text());
}`) },
    2: { prompt: 'Skompiluj sam plik Main. Zobacz błąd i napraw go na dwa sposoby.', hint: 'Podaj oba pliki albo -sourcepath src.', solution: X(`for (String command : List.of("javac -d classes src/Main.java", "javac -d classes src/Main.java src/Price.java", "javac -d classes -sourcepath src src/Main.java")) {
    try (Project project = shop()) { // za każdym razem od zera
        System.out.println(command + " → " + error(project.run(command)));
    }
}`) },
    3: { prompt: 'Zmień typ metody w Price i skompiluj tylko ten plik. Uruchom program.', hint: 'Main.class nadal szuka starej metody.', solution: X(`try (Project project = shop()) {
    project.run("javac -d classes src/Price.java src/Main.java");
    project.write("src/Price.java", PRICE.replace("static int", "static long"));
    System.out.println("kompilacja samego Price: kod " + project.run("javac -d classes src/Price.java").code());
    System.out.println("uruchomienie: " + (project.run("java -cp classes Main").text().contains("NoSuchMethodError") ? "NoSuchMethodError" : "działa"));
    project.run("javac -d classes src/Price.java src/Main.java");
    System.out.println("po kompilacji obu: " + project.run("java -cp classes Main").text());
}`) },
    4: { prompt: 'Zmień stałą VAT i skompiluj tylko jej klasę. Dlaczego program pokazuje starą wartość?', hint: 'Kompilator wkopiował liczbę do Main.class.', solution: X(`try (Project project = new Project()) {
    project.write("src/Tax.java", "class Tax { static final int VAT = 8; }")
            .write("src/Main.java", "class Main { public static void main(String[] args) { System.out.println(\\"VAT \\" + Tax.VAT); } }");
    project.run("javac -d classes src/Tax.java src/Main.java");
    project.write("src/Tax.java", "class Tax { static final int VAT = 23; }");
    project.run("javac -d classes src/Tax.java");
    System.out.println("tylko Tax: " + project.run("java -cp classes Main").text()); // żadnego błędu, zła liczba
    project.run("javac -d classes src/Tax.java src/Main.java");
    System.out.println("wszystko: " + project.run("java -cp classes Main").text());
}`) },
    5: { prompt: 'Usuń plik Price.java i zbuduj Main bez czyszczenia, a potem od zera.', hint: 'Stara klasa leży w classes.', solution: X(`try (Project project = shop()) {
    project.run("javac -d classes src/Price.java src/Main.java");
    Files.delete(project.dir.resolve("src/Price.java"));
    System.out.println("bez czyszczenia: " + error(project.run("javac -cp classes -d classes src/Main.java")));
    System.out.println("nowy katalog: " + error(project.run("javac -cp clean -d clean src/Main.java"))); // to zobaczy kolega po git clone
}`) },
    6: { prompt: 'Użyj klasy z biblioteki, której nie ma. Pokaż błąd kompilacji.', hint: 'import com.acme.Printer.', solution: X(`try (Project project = new Project()) {
    project.write("src/Main.java", "import com.acme.Printer;\\nclass Main { Printer printer; }");
    Result result = project.run("javac -d classes src/Main.java");
    System.out.println("kod " + result.code() + ": " + error(result)); // brakuje JAR-a, a nie importu
}`) },
    7: { prompt: 'Zbuduj z biblioteką, ale uruchom bez niej.', hint: 'Classpath podaje się dwa razy: przy javac i przy java.', solution: X(`try (Project project = new Project()) {
    project.write("lib-src/com/acme/Printer.java", "package com.acme;\\npublic class Printer { public static void print() { System.out.println(\\"drukuje\\"); } }")
            .write("src/Main.java", "class Main { public static void main(String[] args) { com.acme.Printer.print(); } }");
    project.run("javac -d lib lib-src/com/acme/Printer.java");
    System.out.println("kompilacja: kod " + project.run("javac -cp lib -d classes src/Main.java").code());
    System.out.println("bez biblioteki: " + (project.run("java -cp classes Main").text().contains("NoClassDefFoundError") ? "NoClassDefFoundError" : "działa"));
    System.out.println("z biblioteką: " + project.run("java -cp classes" + File.pathSeparator + "lib Main").text());
}`, '', ['java.io.File']) },
    8: { prompt: 'Program czyta plik z ustawieniami. Pokaż, co się stanie, gdy nikt go nie skopiuje.', hint: 'getResource oddaje null.', solution: X(`try (Project project = new Project()) {
    project.write("res/config.properties", "currency=PLN")
            .write("src/Main.java", "class Main { public static void main(String[] args) { System.out.println(Main.class.getResource(\\"/config.properties\\") == null ? \\"brak pliku\\" : \\"jest plik\\"); } }");
    project.run("javac -d classes src/Main.java"); // javac nie kopiuje zasobów
    System.out.println(project.run("java -cp classes Main").text());
    Files.copy(project.dir.resolve("res/config.properties"), project.dir.resolve("classes/config.properties"));
    System.out.println(project.run("java -cp classes Main").text());
}`) },
    9: { prompt: 'Spakuj klasy do pliku JAR z klasą startową i uruchom go.', hint: '--main-class.', solution: X(`try (Project project = shop()) {
    project.run("javac -d classes src/Price.java src/Main.java");
    project.run("jar --create --file app.jar --main-class Main -C classes .");
    project.run("jar --list --file app.jar").text().lines().filter(name -> !name.endsWith("/")).sorted().forEach(System.out::println);
    System.out.println("→ " + project.run("java -jar app.jar").text());
}`) },
    10: { prompt: 'Wykonuj kroki po kolei i zatrzymaj się na pierwszym błędzie.', hint: 'Kod wyjścia inny niż 0.', solution: X(`try (Project project = shop()) {
    project.write("src/Price.java", "class Price { static int total(int one, int count) { return one * ; } }"); // literówka
    for (String step : List.of("javac -d classes src/Price.java src/Main.java", "jar --create --file app.jar -C classes .", "java -cp app.jar Main")) {
        Result result = project.run(step);
        System.out.println((result.code() == 0 ? "OK   " : "BŁĄD ") + step.split(" ")[0]);
        if (result.code() != 0) break; // bez tego spakujesz stare klasy
    }
}`) },
    11: { prompt: 'Dodaj krok testów. Nieudany test ma zatrzymać pakowanie.', hint: 'System.exit(1) w klasie testów.', solution: X(`for (int expected : new int[]{60, 61}) {
    try (Project project = shop()) {
        project.write("test/Tests.java", "class Tests { public static void main(String[] args) { System.exit(Price.total(20, 3) == " + expected + " ? 0 : 1); } }");
        boolean ok = project.run("javac -d classes src/Price.java src/Main.java test/Tests.java").code() == 0
                && project.run("java -cp classes Tests").code() == 0
                && project.run("jar --create --file app.jar --main-class Main -C classes .").code() == 0;
        System.out.println("test oczekuje " + expected + ": " + (ok ? "gotowe" : "zatrzymane") + ", app.jar " + (Files.exists(project.dir.resolve("app.jar")) ? "jest" : "nie ma"));
    }
}`) },
    12: { prompt: 'Trzy części projektu zależą od siebie. Wylicz kolejność budowania.', hint: 'Najpierw odwiedź to, czego dana część potrzebuje.', solution: A(ORDER, `System.out.println(order(Map.of("strona", List.of("sklep", "wspólne"), "sklep", List.of("wspólne"), "wspólne", List.of())));`, 'Exception', TS) },
    13: { prompt: 'Wykryj, że dwie części zależą od siebie w koło.', hint: 'Pamiętaj drogę, którą przyszedłeś.', solution: A(ORDER, `try {
    order(Map.of("sklep", List.of("klienci"), "klienci", List.of("maile"), "maile", List.of("klienci")));
} catch (IllegalStateException e) {
    System.out.println(e.getMessage()); // Maven i Gradle też odmówią budowania
}`, 'Exception', TS) },
    14: { prompt: 'Pomiń kompilację, gdy klasa jest nowsza niż kod.', hint: 'Files.getLastModifiedTime.', solution: X(`try (Project project = shop()) {
    Path source = project.dir.resolve("src/Price.java"), compiled = project.dir.resolve("classes/Price.class");
    for (String event : List.of("pierwszy raz", "bez zmian", "po zmianie")) {
        if (event.equals("po zmianie")) Files.setLastModifiedTime(source, FileTime.from(Instant.now().plusSeconds(5)));
        boolean needed = Files.notExists(compiled) || Files.getLastModifiedTime(source).compareTo(Files.getLastModifiedTime(compiled)) > 0;
        if (needed) project.run("javac -d classes src/Price.java");
        System.out.println(event + ": " + (needed ? "kompiluję" : "pomijam"));
    }
}`, '', ['java.nio.file.attribute.FileTime', 'java.time.Instant']) },
    15: { prompt: 'Data pliku bywa myląca. Porównaj ją z sumą kontrolną treści.', hint: 'SHA-256 z bajtów pliku.', solution: X(`try (Project project = shop()) {
    Path source = project.dir.resolve("src/Price.java");
    String before = hash(source);
    FileTime time = Files.getLastModifiedTime(source);
    Files.setLastModifiedTime(source, FileTime.from(Instant.now().plusSeconds(5))); // np. po zmianie gałęzi w Git
    System.out.println("data inna: " + !time.equals(Files.getLastModifiedTime(source)) + ", treść inna: " + !before.equals(hash(source)));
    project.write("src/Price.java", PRICE + " ");
    System.out.println("po dopisaniu spacji treść inna: " + !before.equals(hash(source)));
}`, `static String hash(Path file) throws Exception { // podobnie sprawdza Gradle
    return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(Files.readAllBytes(file)));
}

`, ['java.nio.file.attribute.FileTime', 'java.security.MessageDigest', 'java.time.Instant', 'java.util.HexFormat']) },
    16: { prompt: 'Zmierz, o ile wolniej jest kompilować pięć plików osobno niż naraz.', hint: 'Każde javac uruchamia nową maszynę Javy.', solution: X(`try (Project project = new Project()) {
    StringBuilder all = new StringBuilder("javac -d classes");
    for (int i = 1; i <= 5; i++) {
        project.write("src/C" + i + ".java", "class C" + i + " { }");
        all.append(" src/C").append(i).append(".java");
    }
    long start = System.nanoTime();
    for (int i = 1; i <= 5; i++) project.run("javac -d classes src/C" + i + ".java");
    long separate = System.nanoTime() - start;
    start = System.nanoTime();
    project.run(all.toString());
    long together = System.nanoTime() - start;
    System.out.println("naraz co najmniej 2 razy szybciej: " + (separate > 2 * together));
}`) },
    17: { prompt: 'Skompiluj dla Javy 17 kod, który używa metody z Javy 21.', hint: '--release 17.', solution: X(`try (Project project = new Project()) {
    project.write("src/Main.java", "class Main { public static void main(String[] args) { System.out.println(java.util.List.of(7, 8).getFirst()); } }");
    for (int release : new int[]{17, 21}) System.out.println("--release " + release + ": " + error(project.run("javac --release " + release + " -d classes src/Main.java")));
}`) },
    18: { prompt: 'Odczytaj z pliku .class, dla której Javy powstał.', hint: 'Bajty 6 i 7; Java 17 to 61.', solution: X(`try (Project project = shop()) {
    for (int release : new int[]{17, 21, 25}) {
        project.run("javac --release " + release + " -d classes src/Price.java");
        byte[] bytes = Files.readAllBytes(project.dir.resolve("classes/Price.class"));
        int major = (bytes[6] & 0xff) << 8 | bytes[7] & 0xff;
        System.out.println("numer " + major + " → Java " + (major - 44));
    }
}`) },
    19: { prompt: 'Uruchom klasę zbudowaną dla nowszej Javy, niż masz.', hint: 'Podmień numer w bajcie 7 pliku .class.', solution: X(`try (Project project = shop()) {
    project.run("javac -d classes src/Price.java src/Main.java");
    Path file = project.dir.resolve("classes/Main.class");
    byte[] bytes = Files.readAllBytes(file);
    bytes[7] = 99; // udaję Javę 55
    Files.write(file, bytes);
    System.out.println(project.run("java -cp classes Main").text().contains("UnsupportedClassVersionError") ? "UnsupportedClassVersionError: za stara Java na tym komputerze" : "działa");
}`) },
    20: { prompt: 'Na classpath są dwie wersje tej samej klasy. Która wygra?', hint: 'Zamień kolejność katalogów.', solution: X(`try (Project project = shop()) {
    for (String version : List.of("1", "2")) {
        project.write("lib" + version + "-src/Tool.java", "class Tool { public static void main(String[] args) { System.out.println(\\"wersja " + version + "\\"); } }");
        project.run("javac -d lib" + version + " lib" + version + "-src/Tool.java");
    }
    for (String path : List.of("lib1" + File.pathSeparator + "lib2", "lib2" + File.pathSeparator + "lib1"))
        System.out.println(path.replace(File.pathSeparator, " + ") + " → " + project.run("java -cp " + path + " Tool").text()); // pierwsza znaleziona
}`, '', ['java.io.File']) },
    21: { prompt: 'Zbuduj ten sam JAR dwa razy i porównaj sumy. Potem ustaw stałą datę.', hint: 'jar --date=2026-01-01T00:00:00Z.', solution: X(`try (Project project = shop()) {
    project.run("javac -d classes src/Price.java src/Main.java");
    for (String date : List.of("", " --date=2026-01-01T00:00:00Z")) {
        project.run("jar --create --file a.jar" + date + " -C classes .");
        Files.setLastModifiedTime(project.dir.resolve("classes/Main.class"), FileTime.from(Instant.parse("2026-05-05T10:00:00Z").plusSeconds(date.length() * 60L))); // inny czas, ta sama treść
        project.run("jar --create --file b.jar" + date + " -C classes .");
        System.out.println((date.isEmpty() ? "zwykły" : "ze stałą datą") + ": identyczne = " + (Files.mismatch(project.dir.resolve("a.jar"), project.dir.resolve("b.jar")) == -1));
    }
}`, '', ['java.nio.file.attribute.FileTime', 'java.time.Instant']) },
    22: { prompt: 'Uruchom ten sam JAR z różnymi ustawieniami, bez ponownego budowania.', hint: '-Dcurrency=EUR przed -jar.', solution: X(`try (Project project = new Project()) {
    project.write("src/Main.java", "class Main { public static void main(String[] args) { System.out.println(\\"waluta \\" + System.getProperty(\\"currency\\", \\"PLN\\")); } }");
    project.run("javac -d classes src/Main.java");
    project.run("jar --create --file app.jar --main-class Main -C classes .");
    System.out.println(project.run("java -jar app.jar").text());
    System.out.println(project.run("java -Dcurrency=EUR -jar app.jar").text()); // jeden plik, dwa środowiska
}`) },
    23: { prompt: 'Zbuduj dwie części: strona korzysta ze skompilowanego sklepu.', hint: 'Wynik pierwszej części trafia na classpath drugiej.', solution: X(`try (Project project = new Project()) {
    project.write("shop/src/Shop.java", "public class Shop { public static String name() { return \\"sklep\\"; } }")
            .write("web/src/Web.java", "class Web { public static void main(String[] args) { System.out.println(\\"strona: \\" + Shop.name()); } }");
    System.out.println("strona pierwsza: " + error(project.run("javac -cp shop/classes -d web/classes web/src/Web.java")));
    project.run("javac -d shop/classes shop/src/Shop.java");
    project.run("javac -cp shop/classes -d web/classes web/src/Web.java");
    System.out.println(project.run("java -cp shop/classes" + File.pathSeparator + "web/classes Web").text());
}`, '', ['java.io.File']) },
    24: { prompt: 'Biblioteka potrzebuje innych bibliotek. Wypisz wszystkie, które trzeba pobrać.', hint: 'Przechodź dalej, aż nic nowego nie znajdziesz.', solution: A('', `Map<String, List<String>> needs = Map.of("web", List.of("json", "log"), "json", List.of("json-core"), "json-core", List.of(), "log", List.of("log-api"), "log-api", List.of());
Set<String> all = new LinkedHashSet<>();
Deque<String> queue = new ArrayDeque<>(List.of("web"));
while (!queue.isEmpty()) {
    String name = queue.poll();
    if (all.add(name)) queue.addAll(needs.get(name));
}
System.out.println("wpisujesz 1, dostajesz " + all.size() + ": " + all);`, 'Exception', ['java.util.ArrayDeque', 'java.util.Deque']) },
    25: { prompt: 'Sprawdź przed budowaniem, czy komputer ma właściwą Javę i kompilator.', hint: 'Runtime.version().feature() i ToolProvider.', solution: A('', `int required = 21;
System.out.println(Runtime.version().feature() >= required ? "Java w porządku" : "potrzebna Java " + required + " lub nowsza");
System.out.println(ToolProvider.getSystemJavaCompiler() != null ? "kompilator jest" : "to samo środowisko uruchomieniowe (JRE), zainstaluj JDK");`, 'Exception', ['javax.tools.ToolProvider']) },
    26: { prompt: 'Policz, ile czasu tygodniowo traci zespół na ręczne budowanie.', hint: 'Osoby · budowania dziennie · 5 dni · minuty.', solution: A('', `int people = 5, buildsPerDay = 12, manualSeconds = 90, automaticSeconds = 15;
int saved = people * buildsPerDay * 5 * (manualSeconds - automaticSeconds);
System.out.println("oszczędność: " + saved / 3600 + " h " + saved % 3600 / 60 + " min na tydzień"); // i to bez szukania pomyłek`) },
    27: { prompt: 'Zapisz polecenia jako skrypt i pokaż, czego mu brakuje.', hint: 'set -e zatrzyma skrypt po błędzie.', solution: A('', `List<String> lines = List.of("#!/bin/sh", "set -e", "rm -rf classes", "javac -d classes src/*.java", "java -cp classes Tests", "jar --create --file app.jar --main-class Main -C classes .");
System.out.println(String.join("\\n", lines));
System.out.println("brakuje: pobierania bibliotek, pomijania niezmienionych kroków, wersji dla Windows");`) },
    28: { prompt: 'Rozpoznaj przyczynę po komunikacie budowania.', hint: 'Mapa: fragment tekstu → rada.', solution: A(`static String advice(String message) {
    if (message.contains("does not exist")) return "dodaj bibliotekę do kompilacji";
    if (message.contains("cannot find symbol")) return "literówka albo brakująca klasa";
    if (message.contains("NoClassDefFoundError")) return "biblioteki brakuje przy uruchomieniu";
    if (message.contains("NoSuchMethodError")) return "zła wersja biblioteki lub stara klasa, zbuduj od zera";
    if (message.contains("UnsupportedClassVersionError")) return "uruchom nowszą Javą lub zmień --release";
    return "przeczytaj pierwszy błąd od góry";
}

`, `for (String message : List.of("error: package com.acme does not exist", "error: cannot find symbol", "java.lang.NoSuchMethodError: 'int Price.total(int, int)'", "UnsupportedClassVersionError: Main"))
    System.out.println(advice(message));`) },
    29: { prompt: 'Sprawdź cały proces na czystym katalogu, jak robi to serwer CI.', hint: 'Kopiuj tylko pliki, które są w repozytorium.', solution: X(`try (Project laptop = shop(); Project ci = new Project()) {
    laptop.write("lib-src/Extra.java", "public class Extra { }");
    laptop.run("javac -d classes lib-src/Extra.java"); // dodane ręcznie i nigdy nie trafiło do Git
    laptop.write("src/Main.java", MAIN.replace("class Main {", "class Main { Extra extra;"));
    for (String name : List.of("src/Main.java", "src/Price.java")) ci.write(name, Files.readString(laptop.dir.resolve(name))); // git clone
    String command = "javac -cp classes -d classes src/Price.java src/Main.java";
    System.out.println("laptop: kod " + laptop.run(command).code());
    System.out.println("CI: kod " + ci.run(command).code() + ", " + error(ci.run(command)));
}`) },
    30: { prompt: 'Napisz małe narzędzie budowania: kroki z zależnościami, pomijanie wykonanych, stop po błędzie.', hint: 'Mapa kroków; przed krokiem wykonaj te, których potrzebuje.', solution: X(`try (Project project = shop()) {
    project.write("test/Tests.java", "class Tests { public static void main(String[] args) { System.exit(Price.total(2, 2) == 4 ? 0 : 1); } }");
    Builder builder = new Builder(project);
    builder.step("compile", "javac -d classes src/Price.java src/Main.java");
    builder.step("test", "javac -cp classes -d test-classes test/Tests.java", "compile");
    builder.step("run-tests", "java -cp classes" + File.pathSeparator + "test-classes Tests", "test");
    builder.step("package", "jar --create --file app.jar --main-class Main -C classes .", "compile", "run-tests");
    System.out.println("wynik: " + builder.build("package"));
    System.out.println("→ " + project.run("java -jar app.jar").text());
    project.write("test/Tests.java", "class Tests { public static void main(String[] args) { System.exit(1); } }");
    System.out.println("wynik: " + new Builder(project, builder.steps).build("package"));
}`, `record Step(String command, List<String> needs) {
}

static class Builder {
    final Map<String, Step> steps;
    final Set<String> done = new HashSet<>();
    final Project project;

    Builder(Project project) {
        this(project, new LinkedHashMap<>());
    }

    Builder(Project project, Map<String, Step> steps) {
        this.project = project;
        this.steps = steps;
    }

    void step(String name, String command, String... needs) {
        steps.put(name, new Step(command, List.of(needs)));
    }

    boolean build(String name) throws Exception {
        if (done.contains(name)) return true; // compile jest potrzebne dwa razy, a wykona się raz
        for (String need : steps.get(name).needs()) if (!build(need)) return false;
        boolean ok = project.run(steps.get(name).command()).code() == 0;
        System.out.println((ok ? "  OK   " : "  BŁĄD ") + name);
        if (ok) done.add(name);
        return ok;
    }
}

`, ['java.io.File']) },
  },
  quiz: {
    1: Q('B', 'Co to jest build?', ['Uruchamianie programu na komputerze klienta', 'Droga od kodu do gotowego programu', 'Pisanie nowych klas według projektu', 'Sprawdzanie kodu przez kolegę z zespołu'], 'Obejmuje biblioteki, kompilację, testy i pakowanie. Sama kompilacja to tylko jeden z kroków.'),
    2: Q('D', 'Wpisujesz „javac -d classes src/Main.java src/Price.java”, a Main używa Price. Co się stanie?', ['Błąd, bo Price musi być pierwszy', 'Skompiluje się tylko Main', 'Powstanie jeden plik z dwiema klasami', 'Skompilują się obie klasy'], 'Pliki podane razem javac czyta wszystkie, zanim sprawdzi nazwy. Kolejność ma znaczenie dopiero przy osobnych poleceniach.'),
    3: Q('A', '„javac -d classes src/Main.java”, a klasy Price jeszcze nie ma. Co zobaczysz?', ['cannot find symbol', 'ClassNotFoundException przy starcie', 'Ostrzeżenie i gotowy Main.class', 'Kompilator sam utworzy pustą klasę'], 'Kompilator nie wie, co to jest Price. Dodaj plik do polecenia albo podaj -sourcepath src.'),
    4: Q('C', 'Co robi opcja -d w javac?', ['Usuwa stare klasy przed kompilacją', 'Włącza tryb debugowania', 'Wskazuje katalog na pliki .class', 'Dodaje bibliotekę do projektu'], 'Bez niej pliki .class lądują obok kodu i łatwo wrzucić je do Gita.'),
    5: Q('B', 'Zmieniasz „int total” na „long total” w Price i kompilujesz tylko Price. Co z programem?', ['Działa, bo long pomieści int', 'NoSuchMethodError po uruchomieniu', 'Błąd kompilacji klasy Price', 'Java sama skompiluje Main ponownie'], 'Main.class zapamiętał metodę razem z typem wyniku. Takiej już nie ma.'),
    6: Q('D', 'static final int VAT = 8 zmieniasz na 23 i kompilujesz tylko tę klasę. Co pokaże Main?', ['23, bo to ta sama stała', '0, bo stała zniknęła', 'NoSuchFieldError przy starcie', '8, i to bez błędu'], 'Kompilator wkopiował liczbę do Main.class. To najgorszy rodzaj błędu: wszystko „działa”, a wynik jest stary.'),
    7: Q('A', 'Usunięto Price.java, ale „u mnie działa”. Najprostsze wyjaśnienie?', ['W classes została stara klasa', 'Java pobrała klasę z internetu', 'Kompilator pamięta usunięte pliki', 'Main ma zapisany cały kod Price'], 'Po czystym budowaniu pojawi się błąd. Taki sam zobaczy kolega po git clone.'),
    8: Q('C', 'Po co jest polecenie clean?', ['Formatuje kod według zasad zespołu', 'Usuwa nieużywane biblioteki z komputera', 'Usuwa wyniki poprzedniego budowania', 'Kasuje historię zmian w Git'], 'Budowanie od zera nie skorzysta z resztek. Kosztuje czas, więc na co dzień nie jest potrzebne za każdym razem.'),
    9: Q('B', 'javac skompilował klasy, a program nie widzi config.properties. Dlaczego?', ['Plik properties trzeba skompilować osobno', 'javac nie kopiuje zasobów', 'Java nie czyta plików z polskimi literami', 'Plik musi mieć rozszerzenie .class'], 'Maven i Gradle kopiują src/main/resources same. Ręcznie łatwo o tym zapomnieć.'),
    10: Q('D', '„package com.acme does not exist” przy kompilacji. Czego brakuje?', ['Pustego katalogu com/acme w kodzie', 'Uprawnień do katalogu wynikowego', 'Słowa public przed klasą', 'Biblioteki na classpath'], 'Import jest dobry, ale kompilator nie ma skąd wziąć klasy.'),
    11: Q('A', 'Program się skompilował, a przy starcie jest NoClassDefFoundError. Co się stało?', ['Biblioteki nie ma na classpath przy uruchomieniu', 'W kodzie jest literówka w nazwie klasy', 'Biblioteka ma za dużo klas', 'Zabrakło pamięci na kompilację'], 'Classpath podaje się osobno dla javac i dla java. Biblioteki nie są wkopiowane do twoich klas.'),
    12: Q('C', 'Na classpath są dwie wersje tej samej klasy. Której użyje Java?', ['Nowszej, bo porówna numery wersji', 'Większej, bo ma więcej metod', 'Tej, która jest wcześniej na liście', 'Zgłosi błąd i nie wystartuje'], 'Zwykły classpath nie zna wersji. Dlatego narzędzie pilnuje, by każda biblioteka była raz.'),
    13: Q('B', 'Kod wyjścia programu równy 1. Jak rozumie go narzędzie budowania?', ['Udało się za pierwszym razem', 'Krok się nie udał, trzeba przerwać', 'Zostało jeszcze jedno zadanie', 'Znaleziono jedną klasę'], 'Zero oznacza sukces, a każda inna liczba błąd. Na tym opierają się też serwery CI.'),
    14: Q('D', 'Test się nie udał, a skrypt mimo to spakował program. Co najpewniej pominięto?', ['Nazwę pliku JAR w poleceniu', 'Kopiowanie zasobów po testach', 'Drugie uruchomienie testów', 'Sprawdzenie kodu wyjścia'], 'W skrypcie sh pomoże set -e. Maven i Gradle przerywają same.'),
    15: Q('A', 'Kiedy wystarczy samo „java Main.java”?', ['Przy małym programie do nauki, bez bibliotek', 'W sklepie z bazą danych i testami', 'Zawsze, od kiedy jest Java 21', 'Tylko wtedy, gdy nie ma metody main'], 'Java skompiluje plik w pamięci. Przy pierwszej bibliotece lub teście przejdź na Maven albo Gradle.'),
    16: Q('C', 'Kolega dodał bibliotekę w ustawieniach IDE. Co zobaczysz po pobraniu projektu?', ['Bibliotekę, bo IDE wysyła ją do Gita', 'Pytanie o hasło do biblioteki', 'Błąd kompilacji', 'Starszą wersję tej biblioteki'], 'Biblioteka musi być w pliku budowania. IDE czyta ją stamtąd, a nie odwrotnie.'),
    17: Q('B', 'Który plik opisuje projekt w Mavenie?', ['build.xml', 'pom.xml', 'build.gradle', 'settings.jar'], 'build.xml należy do Anta, a build.gradle do Gradle. Po nazwie pliku od razu poznasz narzędzie.'),
    18: Q('D', 'W katalogu projektu są build.gradle.kts i gradlew. Czym go zbudujesz?', ['mvn package', 'ant jar', 'javac build.gradle.kts', './gradlew build'], 'Końcówka .kts oznacza zapis w języku Kotlin. gradlew sam pobierze właściwą wersję Gradle.'),
    19: Q('A', 'Po co w repozytorium jest mvnw lub gradlew?', ['Żeby każdy użył tej samej wersji narzędzia', 'Żeby projekt działał bez Javy', 'Żeby przyspieszyć pobieranie kodu', 'Żeby ukryć plik pom.xml'], 'To wrapper. Nowa osoba potrzebuje tylko JDK.'),
    20: Q('C', 'Czego wrapper NIE załatwi za nową osobę w zespole?', ['Pobrania narzędzia budowania', 'Wybrania wersji narzędzia', 'Zainstalowania JDK', 'Uruchomienia tego samego polecenia co inni'], 'Sam mvnw działa na Javie, więc jakaś musi już być na komputerze.'),
    21: Q('B', 'Kompilujesz nową Javą z opcją --release 17. Co to daje?', ['Program działa tylko w Javie 17', 'Klasy dla Javy 17 i brak nowszych metod', 'Szybszą kompilację dużych plików', 'Pobranie Javy 17 z internetu'], 'Użycie list.getFirst() da wtedy błąd kompilacji, a nie awarię u klienta.'),
    22: Q('D', 'UnsupportedClassVersionError na serwerze. Co to znaczy?', ['Plik JAR jest uszkodzony', 'Brakuje klasy z metodą main', 'Biblioteka ma złą licencję', 'Serwer ma za starą Javę dla tych klas'], 'Numer 65 to Java 21, a 69 to Java 25. Zaktualizuj Javę albo zbuduj z niższym --release.'),
    23: Q('A', 'Klasa ma numer wersji 61. Dla której Javy powstała?', ['17', '61', '11', '21'], 'Odejmij 44: 61 − 44 = 17. Tak samo 65 to Java 21.'),
    24: Q('C', 'Budowanie przyrostowe. Na czym polega?', ['Każde budowanie dodaje jedną klasę', 'Wersja programu rośnie o jeden', 'Kroki bez zmian są pomijane', 'Program buduje się od końca'], 'Gradle porównuje wejścia i wyjścia każdego zadania. Dzięki temu drugie budowanie trwa chwilę.'),
    25: Q('B', 'Zmieniła się tylko data pliku, a treść jest ta sama. Czemu lepiej patrzeć na sumę kontrolną?', ['Bo data zajmuje więcej miejsca', 'Bo nie zbudujesz ponownie bez powodu', 'Bo Java nie zna daty pliku', 'Bo suma mówi, kto zmienił plik'], 'Data zmienia się na przykład przy przełączaniu gałęzi w Git.'),
    26: Q('D', 'Części projektu: strona potrzebuje sklepu, a sklep wspólnych klas. Co zbudować najpierw?', ['Stronę, bo widzi ją klient', 'Sklep, bo jest w środku', 'Wszystko jedno, byle razem', 'Wspólne klasy'], 'Zaczyna się od części, która nikogo nie potrzebuje. Narzędzie wylicza to samo.'),
    27: Q('A', 'Sklep zależy od klientów, a klienci od sklepu. Co zrobi Maven?', ['Odmówi budowania z powodu koła', 'Zbuduje obie części dwa razy', 'Wybierze pierwszą alfabetycznie', 'Połączy je w jeden projekt'], 'Nie ma od czego zacząć. Wydziel wspólną część, od której zależą obie.'),
    28: Q('C', 'Dodajesz jedną bibliotekę, a w projekcie pojawia się ich dziesięć. Dlaczego?', ['Narzędzie pobrało wszystkie wersje', 'Serwer dodał reklamowane biblioteki', 'Ta biblioteka potrzebuje innych', 'Każda klasa ma osobny plik JAR'], 'To zależności przechodnie. Ręczne szukanie ich wszystkich bywa pracą na cały dzień.'),
    29: Q('B', 'Dlaczego katalogu target lub build nie dodaje się do Gita?', ['Bo Git nie przyjmuje plików binarnych', 'Bo da się go odtworzyć z kodu', 'Bo zawiera hasła zespołu', 'Bo ma zbyt długą nazwę'], 'Trzymaj w repozytorium przepis i składniki, a nie gotowe ciasto. Wpisz katalog do .gitignore.'),
    30: Q('D', 'Dlaczego lepiej nie trzymać w Git katalogu lib z plikami JAR?', ['Bo JAR w Git przestaje działać', 'Bo Java odczyta go dwa razy', 'Bo nie można go potem usunąć', 'Bo nie widać wersji ani pochodzenia, a repozytorium puchnie'], 'Wpis w pliku budowania mówi dokładnie: skąd, co i w której wersji.'),
    31: Q('A', 'Ten sam kod daje dwa pliki JAR o różnych sumach. Częsty powód?', ['Daty plików zapisane w środku', 'Losowa kolejność metod w klasach', 'Inna prędkość procesora', 'Kompilator dodaje numer użytkownika'], 'JAR to ZIP i pamięta daty. Stała data (np. jar --date) pomaga uzyskać identyczny wynik.'),
    32: Q('C', 'Po co komuś budowanie dające zawsze identyczny plik?', ['Żeby plik był mniejszy', 'Żeby program szybciej startował', 'Żeby sprawdzić, że JAR powstał z tego kodu', 'Żeby nie trzeba było testów'], 'Każdy może zbudować program sam i porównać sumę. To utrudnia podmianę pliku.'),
    33: Q('B', 'Na laptopie jest baza testowa, na serwerze prawdziwa. Jak budować?', ['Osobny JAR dla każdego środowiska', 'Jeden JAR, a adres bazy podać z zewnątrz', 'Zmieniać kod przed każdym wdrożeniem', 'Trzymać oba hasła w kodzie i wybierać'], 'Na serwer trafia dokładnie to, co przeszło testy. Ustawienia daj przez zmienne środowiskowe.'),
    34: Q('D', 'Czym jest CI, na przykład GitHub Actions?', ['Edytorem kodu działającym w przeglądarce', 'Nowym językiem do opisu projektu', 'Miejscem na gotowe biblioteki', 'Serwerem, który buduje i testuje każdą zmianę'], 'Zaczyna od czystego komputera, więc szybko wykrywa „u mnie działa”.'),
    35: Q('A', 'U ciebie działa, a w CI jest błąd kompilacji. Co sprawdzisz najpierw?', ['Czy wszystkie pliki są w Git', 'Czy serwer CI ma większy ekran', 'Czy nazwa gałęzi jest krótka', 'Czy testy są posortowane'], 'git status pokaże plik, którego nie dodano. Potem zbuduj od zera u siebie.'),
    36: Q('C', 'Które polecenie najlepiej udaje CI na twoim laptopie?', ['Uruchomienie programu z IDE', 'Kompilacja jednego zmienionego pliku', 'Świeży git clone i budowanie z terminala', 'Ponowne włączenie komputera'], 'Świeża kopia nie ma starych klas ani ustawień IDE.'),
    37: Q('B', 'Pierwsze budowanie trwa 3 minuty, drugie 10 sekund. Dlaczego?', ['Drugie pomija kompilację zawsze', 'Biblioteki są już na dysku', 'Internet przyspiesza po południu', 'Testy wykonują się tylko raz w życiu'], 'Maven trzyma je w ~/.m2/repository, a Gradle w ~/.gradle/caches.'),
    38: Q('D', 'Kompilacja 5 plików osobnymi poleceniami trwa dużo dłużej niż jednym. Główna przyczyna?', ['Pliki są czytane od końca', 'javac czeka między poleceniami', 'Dysk zapisuje je pięć razy', 'Każde javac uruchamia Javę od nowa'], 'Gradle idzie dalej: trzyma w tle proces, który pamięta wczytane klasy.'),
    39: Q('A', 'Skąd Maven wie, gdzie leży kod, choć nic mu nie wpisano?', ['Ma stały układ: src/main/java', 'Przeszukuje cały dysk', 'Pyta o to przy pierwszym uruchomieniu', 'Czyta ustawienia edytora'], 'To „konwencja zamiast konfiguracji”. Nowa osoba od razu odnajdzie się w projekcie.'),
    40: Q('C', 'Gdzie w układzie Mavena i Gradle leżą testy?', ['src/main/tests', 'test/main/java', 'src/test/java', 'target/test'], 'Są oddzielone od programu, więc nie trafią do gotowego JAR.'),
    41: Q('B', 'Dlaczego klasy testów nie powinny trafić do JAR dla klienta?', ['Bo testy w JAR uruchomią się same', 'Bo powiększają go i dokładają zbędne biblioteki', 'Bo JAR przyjmuje najwyżej sto klas', 'Bo Java zabrania klas o nazwie Test'], 'Klient nie potrzebuje JUnit. Mniej bibliotek to też mniej dziur bezpieczeństwa.'),
    42: Q('D', 'Zespół ma skrypt build.sh. Czego brakuje mu najbardziej w porównaniu z Mavenem?', ['Możliwości uruchomienia javac', 'Pakowania do pliku JAR', 'Usuwania starych plików', 'Pobierania bibliotek z ich zależnościami'], 'Skrypt wykona te same polecenia, ale wersje i konflikty zostają na twojej głowie.'),
    43: Q('A', 'Błędów kompilacji jest 40. Od którego zacząć?', ['Od pierwszego', 'Od ostatniego', 'Od najdłuższego', 'Od losowego'], 'Jeden brakujący import potrafi wywołać resztę. Popraw pierwszy i zbuduj ponownie.'),
    44: Q('C', 'java -jar app.jar zgłasza „no main manifest attribute”. Czego brakuje?', ['Pliku config.properties w JAR', 'Klasy o nazwie Main', 'Wpisu, którą klasę uruchomić', 'Uprawnień do pliku JAR'], 'Dodaj --main-class przy tworzeniu JAR. W Mavenie i Gradle ustawia się to w pliku projektu.'),
    45: Q('B', 'Co jest w środku pliku JAR?', ['Kod źródłowy i historia zmian', 'Klasy .class, zasoby i manifest', 'Cała Java potrzebna do startu', 'Tylko metoda main i jej klasa'], 'To zwykły ZIP. Zajrzyj poleceniem jar --list --file app.jar.'),
    46: Q('D', 'Zwykły JAR działa u ciebie, a u klienta jest NoClassDefFoundError: com/fasterxml/… Dlaczego?', ['Klient ma inny system operacyjny', 'JAR trzeba najpierw rozpakować', 'Nazwa JAR jest za długa', 'Zwykły JAR nie zawiera bibliotek'], 'Spring Boot buduje JAR razem z bibliotekami. Bez tego musisz je dostarczyć osobno.'),
    47: Q('A', 'Które narzędzie spotkasz najpewniej w starym systemie z 2006 roku?', ['Ant', 'Gradle', 'npm', 'Docker'], 'Ant powstał przed Mavenem i Gradle. Plik build.xml opisuje w nim każdy krok.'),
    48: Q('C', 'Czym Ant różni się od Mavena najbardziej?', ['Ant nie potrafi utworzyć pliku JAR', 'Ant działa tylko w systemie Linux', 'W Ancie sam opisujesz kroki, Maven ma je gotowe', 'Ant nie używa plików XML'], 'Daje to swobodę, ale każdy projekt wygląda inaczej.'),
    49: Q('B', 'Aplikacja na Androida. Które narzędzie jest tam podstawowe?', ['Ant', 'Gradle', 'Maven', 'Make'], 'Google przygotowuje wtyczkę do Gradle, a Android Studio z niej korzysta.'),
    50: Q('D', 'Czy trzeba znać i Maven, i Gradle?', ['Nie, oba znikną za rok', 'Nie, wystarczy samo IDE', 'Tak, bo każdy projekt używa obu naraz', 'Jedno dobrze, drugie na tyle, by zbudować i dodać bibliotekę'], 'Pojęcia są wspólne: zależności, zakresy, testy, pakowanie. Różni się zapis.'),
    51: Q('A', 'W pom.xml ktoś wpisał hasło do serwera. Co robisz?', ['Zmieniasz hasło i trzymasz je poza projektem', 'Przenosisz je do komentarza', 'Zmieniasz nazwę pliku na tajny.xml', 'Usuwasz linię w następnym commicie i tyle'], 'Hasło zostaje w historii Gita, więc trzeba je zmienić. Miejsce na dane dostępowe to settings.xml lub sekrety CI.'),
    52: Q('C', 'Budowanie ściąga i uruchamia wtyczki z internetu. Co z tego wynika?', ['Budowanie nie działa bez przeglądarki', 'Wtyczki są zawsze sprawdzone', 'Obca wtyczka może wykonać dowolny kod', 'Trzeba płacić za każdą wtyczkę'], 'Używaj znanych wtyczek ze stałą wersją. Dotyczy to też cudzych projektów, które budujesz.'),
    53: Q('B', 'Dlaczego lepiej wpisać wersję 2.17.2 niż „najnowsza”?', ['Bo starsze wersje są szybsze', 'Bo to samo budowanie da jutro ten sam wynik', 'Bo „najnowsza” kosztuje więcej', 'Bo Java nie zna słowa „najnowsza”'], 'Zmianę wersji zrobisz wtedy świadomie i przetestujesz.'),
    54: Q('D', 'Brak internetu, a trzeba zbudować projekt. Czy się da?', ['Nigdy, narzędzia działają tylko online', 'Tak, ale bez kompilacji', 'Tak, jeśli projekt jest w chmurze', 'Tak, jeśli biblioteki były już pobrane'], 'Maven ma opcję -o, a Gradle --offline.'),
    55: Q('A', 'Gdzie Maven domyślnie szuka bibliotek w internecie?', ['Maven Central', 'GitHub Issues', 'start.spring.io', 'Docker Hub'], 'Firmy często stawiają własny serwer pośredni, np. Nexus lub Artifactory.'),
    56: Q('C', '„mvn package” przechodzi, ale IDE podkreśla pół projektu na czerwono. Czemu ufać?', ['IDE, bo jest nowsze', 'Żadnemu, trzeba zainstalować Javę', 'Poleceniu; IDE trzeba odświeżyć', 'Temu, które pierwsze skończyło'], 'W IntelliJ użyj „Reload All Maven Projects”. O gotowości decyduje budowanie z terminala.'),
    57: Q('B', 'IDE uruchamia program, a „mvn package” zgłasza błąd. Czy zmiana jest gotowa?', ['Tak, bo klient też ma IDE', 'Nie, bo serwer zbuduje ją tym poleceniem', 'Tak, jeśli błąd jest krótki', 'Tak, jeśli to piątek'], 'Najpierw napraw budowanie. Inaczej zepsujesz pracę całemu zespołowi.'),
    58: Q('D', 'Skąd wziąć gotowy plik budowania do nowego projektu Spring?', ['Skopiować z losowego bloga', 'Napisać z pamięci od zera', 'Poprosić klienta', 'Z start.spring.io'], 'Dostajesz pasujące do siebie wersje i wrapper.'),
    59: Q('A', 'Które pliki trafiają do repozytorium?', ['Kod, zasoby, testy, plik budowania i wrapper', 'Kod oraz katalogi target i build', 'Tylko gotowy JAR z ostatniej wersji', 'Katalog ~/.m2 z bibliotekami'], 'Z tego zestawu każdy odtworzy resztę.'),
    60: Q('C', 'Kto w zespole powinien umieć zbudować projekt?', ['Tylko osoba, która go zaczęła', 'Tylko administrator serwera', 'Każdy, jednym poleceniem', 'Nikt, robi to samo IDE'], 'Dobry sprawdzian: nowa osoba buduje projekt pierwszego dnia bez pytania o pomoc.'),
    61: Q('B', 'Co wpisać w README projektu o budowaniu?', ['Adres domowy autora i jego telefon', 'Wersję Javy i jedno polecenie', 'Listę wszystkich klas', 'Treść całego pom.xml'], 'Reszta jest w pliku budowania i nie może się z README rozjechać.'),
    62: Q('D', 'Budowanie trwa 20 minut. Co sprawdzić na początku?', ['Kolor motywu w IDE', 'Długość nazw klas', 'Liczbę komentarzy', 'Który krok zabiera najwięcej czasu'], 'Najczęściej są to testy. Bez pomiaru przyspieszysz nie to, co trzeba.'),
    63: Q('A', 'Ktoś przyspieszył budowanie przez wyłączenie testów na stałe. Twoja uwaga?', ['Zepsuty kod trafi teraz do klienta', 'Świetnie, testy są dla początkujących', 'Trzeba wyłączyć też kompilację', 'Budowanie bez testów nie utworzy JAR'], 'Lepiej uruchamiać je równolegle albo wydzielić wolne testy do osobnego kroku.'),
    64: Q('C', 'Czy „Build” w IDE i „mvn package” to zawsze to samo?', ['Tak, IDE zawsze woła Maven', 'Tak, różnią się tylko nazwą', 'Nie, IDE często kompiluje samo i bez testów', 'Nie, Maven nie kompiluje'], 'Można ustawić IDE tak, by oddawało budowanie Mavenowi lub Gradle.'),
    65: Q('B', 'Co znaczy, że plik budowania jest „deklaratywny”?', ['Opisuje każdy krok po kolei', 'Mówi, co ma być, a nie jak to zrobić', 'Można go podpisać u notariusza', 'Nie da się go zmienić'], 'W Mavenie piszesz „używam JUnit 5”, a pobieranie i classpath to już sprawa narzędzia.'),
    66: Q('D', 'Rekrutacja: „po co Maven, skoro jest IDE?”. Dobra odpowiedź:', ['Bo IDE nie kompiluje Javy', 'Bo Maven ma ładniejsze okna', 'Bo IDE jest płatne', 'Bo każdy, także serwer, buduje tak samo bez IDE'], 'Dodaj też biblioteki z zależnościami i zatrzymanie po nieudanym teście.'),
    67: Q('A', 'Zmiana tylko w pliku README. Czy serwer CI musi budować cały program?', ['Nie musi, można pominąć takie zmiany', 'Musi, inaczej Git odrzuci plik', 'Musi, bo README trafia do klas', 'Nie, CI nie widzi takich plików'], 'Większość serwerów pozwala ustawić, które ścieżki uruchamiają budowanie.'),
    68: Q('C', 'Co to jest artefakt?', ['Błąd, którego nie da się powtórzyć', 'Stary, nieużywany kod', 'Gotowy wynik budowania, np. plik JAR', 'Komentarz w pliku budowania'], 'Ma nazwę i wersję, np. sklep-1.4.0.jar. Można go wysłać do repozytorium artefaktów.'),
    69: Q('B', 'Dlaczego gotowy JAR ma numer wersji w nazwie?', ['Bo Java go wymaga', 'Bo wiadomo, co działa u klienta', 'Bo bez numeru plik jest pusty', 'Bo numer przyspiesza start'], 'Przy zgłoszeniu błędu od razu sprawdzisz właściwy kod.'),
    70: Q('D', 'Wdrożenie: zbudować ponownie na serwerze czy wysłać JAR z CI?', ['Zbudować ponownie, będzie świeższy', 'Bez różnicy, kod jest ten sam', 'Wysłać kod e-mailem', 'Wysłać JAR z CI, bo to on przeszedł testy'], 'Drugie budowanie może użyć innej Javy lub wersji biblioteki.'),
    71: Q('A', '„javac src/*.java” przestał działać po dodaniu podkatalogu z pakietem. Dlaczego?', ['Gwiazdka nie obejmuje podkatalogów', 'Pakiet może mieć tylko jedną klasę', 'javac nie zna gwiazdki w Linuksie', 'Podkatalog musi mieć plik main'], 'Narzędzia same przechodzą całe drzewo katalogów.'),
    72: Q('C', 'Classpath w Windows i Linux. Co trzeba zmienić w ręcznym poleceniu?', ['Wielkość liter w nazwie java', 'Kolejność bibliotek', 'Znak rozdzielający: ; albo :', 'Nic, polecenie jest takie samo'], 'To częsty powód, dla którego skrypt kolegi nie działa. Maven i Gradle robią to same.'),
    73: Q('B', 'Budowanie działa tylko w katalogu C:\\projekty\\jan. Co jest źle?', ['Imię w ścieżce jest za krótkie', 'W pliku wpisano ścieżkę z jednego komputera', 'Windows wymaga dysku D', 'Projekt ma za mało katalogów'], 'Używaj ścieżek liczonych od katalogu projektu.'),
    74: Q('D', 'Na jednym komputerze polskie litery w programie są dobre, na drugim nie. Co ustawić w budowaniu?', ['Język systemu na angielski', 'Większą czcionkę w konsoli', 'Inną nazwę klasy', 'Kodowanie źródeł UTF-8'], 'Od Javy 18 javac domyślnie używa UTF-8, ale starsze wersje brały kodowanie z systemu.'),
    75: Q('A', 'Jak często uruchamiać pełne budowanie podczas pracy?', ['Przed wysłaniem zmian, a na co dzień tylko potrzebne kroki', 'Raz w miesiącu, przed wydaniem', 'Po każdej wpisanej linii', 'Nigdy, robi to klient'], 'W trakcie pisania wystarczy jeden test. Resztę sprawdzi jeszcze CI.'),
    76: Q('C', 'Zepsute budowanie na głównej gałęzi. Co robi zespół?', ['Każdy naprawia je u siebie po cichu', 'Czeka do końca sprintu', 'Naprawia od razu lub cofa zmianę', 'Wyłącza CI na tydzień'], 'Dopóki jest zepsute, nikt nie wie, czy jego własna zmiana jest dobra.'),
    77: Q('B', 'Biblioteka działa w wersji 1, a w 2 usunięto metodę. Kiedy się o tym dowiesz bez ponownej kompilacji?', ['Przy pobieraniu biblioteki', 'Dopiero przy wywołaniu tej metody', 'Przy zapisie pliku w IDE', 'Nigdy, Java doda metodę'], 'NoSuchMethodError wyskoczy w trakcie pracy programu, często u klienta.'),
    78: Q('D', 'Co robi narzędzie, gdy dwie biblioteki chcą różnych wersji trzeciej?', ['Usuwa obie biblioteki', 'Pobiera obie i łączy klasy', 'Zawsze pyta użytkownika', 'Wybiera jedną według swoich zasad'], 'Maven bierze najbliższą w drzewie, a Gradle najwyższą. Później nauczysz się to sprawdzać.'),
    79: Q('A', 'Do czego służy kod wyjścia 0 w skrypcie CI?', ['Oznacza zielony wynik kroku', 'Liczy znalezione błędy', 'Oznacza brak testów', 'Zatrzymuje serwer'], 'System.exit(0) lub zwykły koniec main dają zero. Nieobsłużony wyjątek daje 1.'),
    80: Q('C', 'Który krok najlepiej wykonać przed testami, żeby szybko odrzucić zły kod?', ['Wysłanie na serwer', 'Podpisanie pliku JAR', 'Kompilację', 'Tworzenie dokumentacji'], 'Trwa sekundy i wyłapuje literówki. Najwolniejsze kroki zostaw na koniec.'),
    81: Q('B', 'Skompilowany Price.class i Main.class pochodzą z różnych dni. Jak bezpiecznie to naprawić?', ['Zmienić daty plików ręcznie', 'Wyczyścić wynik i skompilować wszystko', 'Usunąć tylko starszy plik', 'Uruchomić program dwa razy'], 'Po takim budowaniu wszystkie klasy pasują do obecnego kodu.'),
    82: Q('D', 'Dlaczego narzędzie musi znać zależności między klasami, żeby pominąć kompilację?', ['Żeby narysować wykres', 'Żeby nadać klasom numery', 'Żeby zmniejszyć JAR', 'Bo zmiana jednej klasy może wymagać kompilacji innych'], 'Przykład ze stałą VAT: zmienił się tylko Tax, a przestarzały był Main.'),
    83: Q('A', 'Nowy projekt dla dwóch osób. Kiedy dodać narzędzie budowania?', ['Pierwszego dnia', 'Gdy będzie sto klas', 'Po pierwszym wydaniu', 'Gdy dołączy trzecia osoba'], 'Na początku zajmuje to minutę. Później trzeba przenosić pliki i szukać wersji bibliotek.'),
    84: Q('C', 'Co jest NAJMNIEJ ważne przy wyborze między Mavenem a Gradle?', ['Co zna zespół', 'Co jest już w innych projektach firmy', 'Kolor logo na stronie', 'Czy potrzebne są nietypowe kroki'], 'W zespole znającym Maven Gradle musi dać wyraźny zysk, aby opłaciła się zmiana.'),
    85: Q('B', 'Program ma działać na Javie 17, ale wszyscy mają Javę 25. Gdzie to zapisać?', ['W nazwie każdej klasy', 'W pliku budowania, jako release 17', 'Na kartce przy biurku', 'W ustawieniach IDE jednej osoby'], 'Wtedy pomyłkę wykryje kompilator u każdego i na serwerze.'),
    86: Q('D', 'Test ręcznego procesu: jak sprawdzić, czy instrukcja jest pełna?', ['Przeczytać ją dwa razy', 'Policzyć słowa', 'Poprosić autora o potwierdzenie', 'Wykonać ją na czystym komputerze'], 'Kontener z samym JDK nadaje się do tego świetnie.'),
    87: Q('A', 'Pobrany plik JAR ma sumę SHA-256 inną niż podana na stronie. Co robisz?', ['Nie używam go', 'Zmieniam nazwę i uruchamiam', 'Pobieram jeszcze raz i nie patrzę na sumę', 'Uruchamiam go tylko w piątki'], 'Plik mógł się uszkodzić lub ktoś go podmienił. Narzędzia też potrafią sprawdzać sumy.'),
    88: Q('C', 'Który opis pasuje do Mavena?', ['Sam piszesz każdy krok w XML', 'Budowanie to skrypt w Kotlinie lub Groovy', 'Stały układ i gotowe fazy, plik XML', 'Program do rysowania diagramów'], 'Pierwszy opis to Ant, drugi Gradle.'),
    89: Q('B', 'Co się dzieje po „mvn package”?', ['Tylko pakowanie gotowych klas', 'Wcześniejsze kroki, testy i na końcu JAR', 'Wysłanie programu na serwer klienta', 'Usunięcie katalogu target'], 'Fazy idą po kolei: compile, test, package. Błąd w teście nie dopuści do pakowania.'),
    90: Q('D', 'Budowanie raz się udaje, a raz nie, bez zmian w kodzie. Co podejrzewasz?', ['Zbyt wolne pisanie na klawiaturze', 'Za małą liczbę klas', 'Błąd w pliku README', 'Test zależny od czasu, sieci lub kolejności'], 'Ponowne kliknięcie „uruchom” tylko ukrywa kłopot.'),
    91: Q('A', 'Co daje pamięć podręczna bibliotek na serwerze CI?', ['Krótsze budowanie, bo nie pobiera ich od nowa', 'Lepsze wyniki testów', 'Mniejszy plik JAR', 'Automatyczną zmianę wersji'], 'Klucz pamięci zwykle zależy od pliku budowania. Po zmianie wersji pobierze brakujące.'),
    92: Q('C', 'Kolega proponuje własne narzędzie budowania w Javie. Kiedy to ma sens?', ['Zawsze, własne jest lepsze', 'Gdy projekt ma ponad 10 klas', 'Do nauki, w pracy weź gotowe', 'Gdy nikt nie zna Javy'], 'Zadanie 30 pokazuje, że początek jest prosty. Zależności i wtyczki to lata pracy.'),
    93: Q('B', 'Ile razy wykona się kompilacja, jeśli potrzebują jej testy i pakowanie?', ['Dwa razy, raz dla każdego kroku', 'Raz, bo narzędzie pamięta wykonane kroki', 'Zero, bo robi ją IDE', 'Tyle razy, ile jest klas'], 'Kroki tworzą graf, a każdy węzeł wykonuje się jeden raz.'),
    94: Q('D', 'Która para błąd–przyczyna jest prawdziwa?', ['cannot find symbol → za stara Java na serwerze', 'UnsupportedClassVersionError → literówka w kodzie', 'does not exist → za mało pamięci', 'NoSuchMethodError → inna wersja klasy niż przy kompilacji'], 'Pierwsze trzy pary mają pomieszane przyczyny.'),
    95: Q('A', 'Błąd pojawia się podczas javac czy java? „NoClassDefFoundError”:', ['java', 'javac', 'jar', 'git'], 'Kompilacja się udała. Brakuje klasy dopiero w trakcie działania.'),
    96: Q('C', 'Co najbardziej skraca drogę od zmiany do działającego programu?', ['Dłuższe zebrania o jakości', 'Ręczne kopiowanie plików na serwer', 'Jedno polecenie uruchamiane też przez serwer', 'Osobny człowiek od kompilacji'], 'Automat nie zapomina kroku i nie idzie na urlop.'),
    97: Q('B', 'Zła kolejność: testy → kompilacja → pakowanie. Co będzie nie tak?', ['Nic, wynik jest ten sam', 'Testy sprawdzą stary kod', 'Pakowanie nie znajdzie klas', 'Kompilacja usunie testy'], 'Testy uruchomią poprzednie klasy i powiedzą „wszystko dobrze”.'),
    98: Q('D', 'Która lista jest pełna dla typowego budowania?', ['Pisanie, zapisywanie, wysyłanie', 'Kompilacja i uruchomienie', 'Testy, e-mail, wdrożenie', 'Biblioteki, kompilacja, zasoby, testy, pakowanie'], 'Wdrożenie bywa osobnym krokiem po udanym budowaniu.'),
    99: Q('A', 'Co jest prawdą o narzędziach budowania?', ['Pod spodem też używają kompilatora Javy', 'Zastępują Javę własnym językiem', 'Działają tylko z połączeniem z chmurą', 'Poprawiają błędy w kodzie'], 'Dlatego znajomość javac i classpath pomaga zrozumieć ich komunikaty. To temat następnej lekcji.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Ręczne budowanie jest lepsze, bo widać każde polecenie i nic się nie ukryje', 'Narzędzie jest potrzebne dopiero przy stu klasach i pięciu osobach w zespole', 'Zapisz przepis w projekcie, a każdy zbuduje to samo jednym poleceniem', 'Najważniejsze, żeby program działał w IDE osoby, która go napisała'], 'Przepis leży w Git obok kodu i zmienia się razem z nim.'),
  },
  grafiki: [
    { plik: 'q-stala', pytania: [6, 82], svg: ['przeplyw', { title: 'Skąd stara wartość VAT?',
      alt: 'Kompilator wkopiowuje liczbę 8 do Main.class. Po zmianie na 23 i kompilacji samego Tax klasa Main nadal ma w środku 8.',
      steps: [{ code: 'VAT = 8', lines: ['kompilacja', 'obu klas'], tone: 'net' }, { code: 'Main.class', lines: ['ma w środku', 'liczbę 8'], tone: 'host' }, { code: 'VAT = 23', lines: ['kompilacja', 'tylko Tax'], tone: 'net' }, { code: 'wynik: 8', lines: ['Main.class', 'się nie zmienił'], tone: 'no' }], note: 'Skompiluj też klasy, które używają stałej.' }] },
    { plik: 'q-bledy', pytania: [10, 11, 22, 94], svg: ['tabele', { title: 'Po komunikacie poznasz przyczynę',
      alt: 'Brak pakietu to brak biblioteki przy kompilacji. NoClassDefFoundError to brak biblioteki przy starcie. NoSuchMethodError to inna wersja klasy. UnsupportedClassVersionError to za stara Java.',
      tables: [{ name: 'błędy', cols: ['komunikat', 'kiedy', 'przyczyna'], rows: [['package … does not exist', 'javac', 'brak biblioteki'], ['NoClassDefFoundError', 'java', 'brak biblioteki przy starcie'], ['NoSuchMethodError', 'java', 'inna wersja klasy'], ['UnsupportedClassVersionError', 'java', 'za stara Java']], cell: { '0,1': 'net', '1,1': 'host', '2,1': 'host', '3,1': 'host' } }], note: 'Najpierw ustal, czy zawiodła kompilacja, czy uruchomienie.' }] },
    { plik: 'q-kolejnosc', pytania: [26, 27, 93], svg: ['przeplyw', { title: 'Co budować najpierw?',
      alt: 'Najpierw wspólne klasy, które nikogo nie potrzebują, potem sklep, a na końcu strona.',
      steps: [{ code: 'wspólne', lines: ['nikogo', 'nie potrzebuje'], tone: 'ok' }, { code: 'sklep', lines: ['potrzebuje', 'wspólnych'], tone: 'net' }, { code: 'strona', lines: ['potrzebuje sklepu', 'i wspólnych'], tone: 'net' }], note: 'Koło, np. sklep ↔ klienci, nie ma początku. Będzie błąd.' }] },
    { plik: 'q-wersje', pytania: [21, 23, 85], svg: ['tabele', { title: 'Numer w pliku .class',
      alt: 'Klasa dla Javy 17 ma numer 61, dla 21 numer 65, dla 25 numer 69. Starsza Java nie uruchomi klasy z wyższym numerem.',
      tables: [{ name: 'numer minus 44 = wersja Javy', cols: ['--release', 'numer', 'Java 17', 'Java 21', 'Java 25'], rows: [['17', '61', 'tak', 'tak', 'tak'], ['21', '65', 'nie', 'tak', 'tak'], ['25', '69', 'nie', 'nie', 'tak']], cell: { '0,2': 'ok', '0,3': 'ok', '0,4': 'ok', '1,2': 'no', '1,3': 'ok', '1,4': 'ok', '2,2': 'no', '2,3': 'no', '2,4': 'ok' } }], note: 'Nowa Java uruchomi stare klasy, odwrotnie nie.' }] },
    { plik: 'q-narzedzia', pytania: [17, 18, 48, 88], svg: ['tabele', { title: 'Trzy narzędzia',
      alt: 'Ant używa build.xml i samodzielnie opisanych kroków. Maven używa pom.xml i gotowych faz. Gradle używa build.gradle i zadań w Kotlinie lub Groovy.',
      tables: [{ name: 'jak je poznać', cols: ['narzędzie', 'plik', 'styl', 'polecenie'], rows: [['Ant', 'build.xml', 'sam piszesz kroki', 'ant jar'], ['Maven', 'pom.xml', 'gotowe fazy', './mvnw package'], ['Gradle', 'build.gradle(.kts)', 'zadania w kodzie', './gradlew build']], cell: { '0,1': 'host', '1,1': 'net', '2,1': 'ok' } }], note: 'Zajrzyj do katalogu projektu: plik zdradza narzędzie.' }] },
  ],
};
