// 11/02 javac, java, jar, classpath: pakiety, -jar bez -cp, Class-Path, fat jar, zasoby, ClassNotFoundException a NoClassDefFoundError, javap, jdeps, -parameters, kodowanie
const { A, B, Q } = require('./_11_wspolne.cjs');
const PROGRAM = `static String program(String name, String body) { // kod klasy z metodą main
    return "class " + name + " { public static void main(String[] args) throws Exception { " + body + " } }";
}

static String has(Result result, String... words) { // które ze słów widać w wyniku
    return Stream.of(words).filter(result.text()::contains).findFirst().orElse(result.text());
}

static List<String> files(Path dir) throws IOException {
    try (Stream<Path> found = Files.walk(dir)) {
        return found.filter(Files::isRegularFile).map(file -> dir.relativize(file).toString().replace('\\\\', '/')).sorted().toList();
    }
}

`;
const X = (body, dod = '', importy = []) => B(body, PROGRAM + dod, importy);
const F = ['java.io.File'];
const LIB = `static Project shop() throws Exception { // biblioteka w lib/tool.jar, program w classes
    Project project = new Project();
    project.write("tool/Tool.java", "public class Tool { public static String name() { return \\"tool\\"; } }")
            .write("src/Main.java", program("Main", "System.out.println(\\"mam \\" + Tool.name());"));
    project.run("javac -d tool-classes tool/Tool.java");
    Files.createDirectory(project.dir.resolve("lib"));
    project.run("jar --create --file lib/tool.jar -C tool-classes .");
    project.run("javac -cp lib/tool.jar -d classes src/Main.java");
    return project;
}

`;
const URLI = ['java.net.URL', 'java.net.URLClassLoader'];
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Maven i Gradle robią dużo, ale pod spodem używają tego samego, co ty możesz wpisać ręcznie: kompilatora, uruchamiania i pakowania. Gdy znasz te polecenia, komunikaty narzędzi przestają być zagadką.' },
    { naglowek: 'javac, java i classpath', nowyNaglowek: 'Trzy polecenia i jedna lista', tekst: '- `javac` zamienia `.java` na `.class`.\n- `java` uruchamia klasę z metodą `main`.\n- `jar` pakuje klasy i zasoby do jednego pliku.\n- **Classpath** to lista miejsc, w których szuka się klas: katalogi i pliki JAR. Wpisy rozdziela `;` w Windows, a `:` w Linuksie i macOS.' },
    { naglowek: 'JAR jak walizka z metryczką', nowyNaglowek: 'Jak pudełko z grą', tekst: 'W pudełku są pionki, karty i instrukcja. JAR to pudełko: klasy, obrazki i kartka `MANIFEST.MF`. Na kartce stoi, od czego zacząć: `Main-Class`. Bez tego wpisu `java -jar` nie wie, którą klasę uruchomić.' },
    { naglowek: 'Droga od .java do uruchomionego programu', nowyNaglowek: 'Droga jednej klasy', tekst: 'Katalogi w środku muszą zgadzać się z pakietem:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'package shop; class Main',
      alt: 'Plik src/shop/Main.java po kompilacji z -d classes trafia do classes/shop/Main.class. Na classpath podaje się katalog classes, a uruchamia nazwę shop.Main.',
      steps: [{ code: 'src/shop/Main.java', lines: ['kod źródłowy'], tone: 'host' }, { code: 'classes/shop/Main.class', lines: ['javac -d classes …'], tone: 'net' }, { code: 'shop.Main', lines: ['java -cp classes', 'shop.Main'], tone: 'ok' }], note: 'Na classpath podaj classes, a nie classes/shop.' }] } },
    { naglowek: 'Podstawowe wywołania javac/java', nowyNaglowek: 'Praktyka: z biblioteką', tekst: 'Biblioteka jest potrzebna dwa razy, przy kompilacji i przy uruchomieniu:', kod: `# Windows: zamiast : wpisz ;
javac -cp "lib/*" -d classes src/shop/Main.java
java  -cp "classes:lib/*" shop.Main Ala 5         # Ala i 5 trafią do args` },
    { naglowek: 'Programowe wywołanie kompilatora', nowyNaglowek: 'Praktyka: zajrzyj do środka', tekst: 'Gdy coś dziwi, sprawdź, co naprawdę jest w pliku:', kod: `jar --list --file app.jar                    # jakie klasy i zasoby są w środku
javap -cp app.jar -p shop.Main               # metody klasy, bez kodu źródłowego
java -verbose:class -jar app.jar             # skąd wczytano każdą klasę
jdeps --print-module-deps app.jar            # których modułów Javy używa` },
    { naglowek: 'Jak zbudować i uruchomić executable JAR', nowyNaglowek: 'JAR z bibliotekami: trzy sposoby', tekst: 'Zwykły JAR ma tylko twoje klasy. Biblioteki trzeba dołożyć:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Jak dostarczyć program z bibliotekami?',
      alt: 'Katalog lib i wpis Class-Path wymaga wysłania kilku plików. Fat jar to jeden plik, ale zasoby o tej samej nazwie się nadpisują. Spring Boot trzyma całe JAR-y w środku jednego pliku.',
      tables: [{ name: 'sposoby', cols: ['sposób', 'co wysyłasz', 'na co uważać'], rows: [['Class-Path w manifeście', 'app.jar i lib/', 'nie zgub katalogu lib'], ['fat jar', 'jeden plik', 'te same nazwy się nadpisują'], ['Spring Boot', 'jeden plik', 'zwykłym -cp go nie użyjesz']], cell: { '0,1': 'host', '1,1': 'ok', '2,1': 'ok' } }], note: 'Maven i Gradle przygotują każdy z nich.' }] } },
    { naglowek: 'File.pathSeparator zamiast twardego ";"/":"', nowyNaglowek: 'Opcje, które warto znać', tekst: '- `--release 21`: klasy i metody tylko z Javy 21.\n- `-Xlint:all -Werror`: pokaż ostrzeżenia i nie przepuszczaj ich.\n- `-parameters`: zapisz nazwy parametrów. Korzysta z nich Spring.\n- `-Dnazwa=wartość`: ustawienie dla programu. Podaj je **przed** nazwą klasy lub `-jar`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Obraz Dockera zwykle kończy się na `java -jar app.jar`.\n- Błąd w logu serwera: `NoClassDefFoundError`.\n- Szukanie dwóch wersji tej samej biblioteki.\n- Tomcat i plik WAR: klasy w `WEB-INF/classes`, biblioteki w `WEB-INF/lib`.\n- Rekrutacja: „czym różni się ClassNotFoundException od NoClassDefFoundError?”.' },
    { naglowek: 'Pułapka: ClassNotFoundException vs NoClassDefFoundError', nowyNaglowek: 'Pułapki', tekst: '- `ClassNotFoundException`: ktoś prosił o klasę po nazwie w tekście, np. `Class.forName`.\n- `NoClassDefFoundError`: klasa była przy kompilacji, a teraz jej nie ma. Pojawia się też, gdy wcześniej zawiódł jej blok `static`; wtedy szukaj **pierwszego** błędu w logu.\n- Przy `java -jar` opcja `-cp` jest **ignorowana**.\n- Zasobu z JAR nie otworzysz przez `new File`. Użyj `getResourceAsStream`.' },
    { naglowek: 'Usunięta klasa zależności po kompilacji', nowyNaglowek: 'Źle: -cp razem z -jar', tekst: 'Wygląda rozsądnie, a biblioteki i tak nie widać:', kod: `java -cp "lib/*" -jar app.jar
# Exception in thread "main" java.lang.NoClassDefFoundError: Tool` },
    { naglowek: 'Poprawka: spójny, nieuszkodzony katalog klas', nowyNaglowek: 'Dobrze: dwa poprawne sposoby', tekst: 'Wszystko na classpath i nazwa klasy, albo wpis w manifeście:', kod: `java -cp "app.jar:lib/*" shop.Main

# manifest.txt (z pustą linią na końcu)
# Main-Class: shop.Main
# Class-Path: lib/tool.jar
jar --create --file app.jar --manifest manifest.txt -C classes .
java -jar app.jar` },
    { naglowek: 'Kiedy używać javac/java wprost, a kiedy build toola', nowyNaglowek: 'Kiedy tego użyjesz?', tekst: '- `java Plik.java`: szybka próba bez projektu.\n- `java -jar`: serwer i Docker.\n- `jar --list`, `javap`, `-verbose:class`: szukanie usterek.\n- `javac` i `jar --create` ręcznie: głównie do nauki. W projekcie robi to Maven lub Gradle.' },
    { naglowek: 'Podsumowanie', tekst: '`javac -d` tworzy klasy w katalogach pakietów, `java -cp` szuka ich na classpath, a `jar` pakuje. `java -jar` czyta wszystko z manifestu i pomija `-cp`. Przy błędach pytaj: jaka klasa, z którego pliku i czy to kompilacja, czy uruchomienie.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Skompiluj klasę bez -d i z -d. Pokaż, gdzie trafia plik .class.', hint: 'Bez -d ląduje obok kodu.', solution: X(`for (String command : List.of("javac src/Main.java", "javac -d classes src/Main.java")) {
    try (Project project = new Project()) {
        project.write("src/Main.java", program("Main", ""));
        project.run(command);
        System.out.println(command + " → " + files(project.dir));
    }
}`) },
    2: { prompt: 'Uruchom klasę z pakietu. Pokaż też najczęstszą pomyłkę.', hint: 'Na classpath podaj classes, a nie classes/shop.', solution: X(`try (Project project = new Project()) {
    project.write("src/shop/Main.java", "package shop; " + program("Main", "System.out.println(\\"sklep\\");"));
    project.run("javac -d classes src/shop/Main.java");
    System.out.println(files(project.dir.resolve("classes")));
    System.out.println("dobrze: " + project.run("java -cp classes shop.Main").text());
    System.out.println("źle: " + has(project.run("java -cp classes/shop Main"), "wrong name: shop/Main"));
}`) },
    3: { prompt: 'Skompiluj z programu i wypisz numer linii z błędem.', hint: 'ToolProvider i DiagnosticCollector.', solution: X(`try (Project project = new Project()) {
    project.write("Main.java", "class Main {\\n    int a = 1;\\n    int b = \\"tekst\\";\\n}\\n");
    JavaCompiler compiler = ToolProvider.getSystemJavaCompiler();
    DiagnosticCollector<JavaFileObject> problems = new DiagnosticCollector<>();
    try (StandardJavaFileManager manager = compiler.getStandardFileManager(problems, null, null)) {
        boolean ok = compiler.getTask(null, manager, problems, List.of("-d", project.dir.toString()), null, manager.getJavaFileObjects(project.dir.resolve("Main.java"))).call();
        System.out.println("udało się: " + ok);
    }
    problems.getDiagnostics().forEach(p -> System.out.println("linia " + p.getLineNumber() + ": " + p.getMessage(Locale.ENGLISH))); // tak IDE podkreśla błędy
}`, '', ['javax.tools.DiagnosticCollector', 'javax.tools.JavaCompiler', 'javax.tools.JavaFileObject', 'javax.tools.StandardJavaFileManager', 'javax.tools.ToolProvider']) },
    4: { prompt: 'Włącz ostrzeżenia i zamień je w błąd.', hint: '-Xlint:all oraz -Werror.', solution: X(`try (Project project = new Project()) {
    project.write("Main.java", "import java.util.*; class Main { List names = new ArrayList(); }"); // lista bez typu
    for (String options : List.of("", "-Xlint:all ", "-Xlint:all -Werror ")) {
        Result result = project.run("javac " + options + "-d classes Main.java");
        System.out.println("[" + options.strip() + "] kod " + result.code() + ", ostrzeżenia " + result.text().lines().filter(line -> line.contains("warning: [")).count());
    }
}`) },
    5: { prompt: 'Złóż classpath z katalogu i dwóch JAR-ów, tak by działał w każdym systemie.', hint: 'File.pathSeparator.', solution: A('', `String path = String.join(File.pathSeparator, "classes", "lib/a.jar", "lib/b.jar");
System.out.println("wpisów: " + path.split(Pattern.quote(File.pathSeparator)).length);
System.out.println("znak dobrany do systemu: " + (File.pathSeparator.equals(System.getProperty("os.name").startsWith("Windows") ? ";" : ":")));`, 'Exception', F) },
    6: { prompt: 'Dodaj wszystkie JAR-y z katalogu jedną gwiazdką. Sprawdź, czy obejmie też luźne klasy.', hint: 'lib/* oznacza tylko pliki JAR.', solution: X(`try (Project project = shop()) {
    System.out.println("lib/*: " + project.run("java -cp classes" + File.pathSeparator + "lib/* Main").text());
    System.out.println("tool-classes/*: " + has(project.run("java -cp classes" + File.pathSeparator + "tool-classes/* Main"), "NoClassDefFoundError")); // tu jest .class, nie JAR
}`, LIB, F) },
    7: { prompt: 'Utwórz JAR z klasą startową, wypisz zawartość i uruchom.', hint: 'jar --create, --list i java -jar.', solution: X(`try (Project project = new Project()) {
    project.write("src/Main.java", program("Main", "System.out.println(\\"start\\");"));
    project.run("javac -d classes src/Main.java");
    project.run("jar --create --file app.jar --main-class Main -C classes .");
    System.out.println(project.run("jar --list --file app.jar").text().lines().filter(name -> !name.endsWith("/")).toList());
    System.out.println(project.run("java -jar app.jar").text());
}`) },
    8: { prompt: 'Uruchom JAR bez Main-Class, a potem bez zmiany pliku uruchom go poprawnie.', hint: 'java -cp app.jar Main.', solution: X(`try (Project project = new Project()) {
    project.write("src/Main.java", program("Main", "System.out.println(\\"start\\");"));
    project.run("javac -d classes src/Main.java");
    project.run("jar --create --file app.jar -C classes .");
    System.out.println(has(project.run("java -jar app.jar"), "no main manifest attribute"));
    System.out.println(project.run("java -cp app.jar Main").text());
}`) },
    9: { prompt: 'Sprawdź, czy -cp działa razem z -jar.', hint: 'Biblioteka leży w lib/tool.jar.', solution: X(`try (Project project = shop()) {
    project.run("jar --create --file app.jar --main-class Main -C classes .");
    System.out.println("-cp i -jar: " + has(project.run("java -cp lib/tool.jar -jar app.jar"), "NoClassDefFoundError")); // -cp pominięte
    System.out.println("samo -cp: " + project.run("java -cp app.jar" + File.pathSeparator + "lib/tool.jar Main").text());
}`, LIB, F) },
    10: { prompt: 'Wpisz bibliotekę do manifestu. Zobacz, co będzie, gdy zapomnisz wysłać katalog lib.', hint: 'Class-Path: lib/tool.jar.', solution: X(`try (Project project = shop()) {
    project.write("manifest.txt", "Main-Class: Main\\nClass-Path: lib/tool.jar\\n"); // bez końca linii ostatni wpis zniknie
    project.run("jar --create --file app.jar --manifest manifest.txt -C classes .");
    System.out.println("z lib: " + project.run("java -jar app.jar").text());
    Files.delete(project.dir.resolve("lib/tool.jar"));
    System.out.println("bez lib: " + has(project.run("java -jar app.jar"), "NoClassDefFoundError"));
}`, LIB) },
    11: { prompt: 'Zbuduj jeden JAR z programem i biblioteką w środku.', hint: 'Dwa razy -C.', solution: X(`try (Project project = shop()) {
    project.run("jar --create --file all.jar --main-class Main -C classes . -C tool-classes .");
    Files.delete(project.dir.resolve("lib/tool.jar")); // już niepotrzebny
    System.out.println(project.run("java -jar all.jar").text());
}`, LIB) },
    12: { prompt: 'Dwie biblioteki mają plik o tej samej nazwie. Pokaż, co ginie przy składaniu jednego JAR.', hint: 'Rozpakuj oba do jednego katalogu.', solution: X(`try (Project project = new Project()) {
    for (String name : List.of("a", "b")) {
        project.write(name + "/META-INF/services/shop.Plugin", "plugin-" + name);
        project.run("jar --create --file " + name + ".jar -C " + name + " .");
    }
    for (String name : List.of("a", "b")) project.run("jar --extract --file " + name + ".jar");
    System.out.println("zostało: " + Files.readString(project.dir.resolve("META-INF/services/shop.Plugin"))); // Maven Shade i Shadow potrafią to połączyć
}`) },
    13: { prompt: 'Odczytaj plik z wnętrza JAR. Dlaczego new File go nie widzi?', hint: 'getResourceAsStream("/greeting.txt").', solution: X(`try (Project project = new Project()) {
    project.write("src/Main.java", program("Main", "System.out.println(new java.io.File(\\"greeting.txt\\").exists() + \\" / \\" + new String(Main.class.getResourceAsStream(\\"/greeting.txt\\").readAllBytes()));"));
    project.run("javac -d classes src/Main.java");
    project.write("classes/greeting.txt", "witaj");
    project.run("jar --create --file app.jar --main-class Main -C classes .");
    System.out.println(project.run("java -jar app.jar").text()); // w JAR to nie jest osobny plik na dysku
}`) },
    14: { prompt: 'Wywołaj ClassNotFoundException i NoClassDefFoundError. Porównaj powody.', hint: 'Class.forName oraz usunięty plik .class.', solution: X(`try (Project project = new Project()) {
    project.write("src/Engine.java", "class Engine { }").write("src/ByName.java", program("ByName", "Class.forName(args[0]);")).write("src/Car.java", program("Car", "new Engine();"));
    project.run("javac -d classes src/Engine.java src/ByName.java src/Car.java");
    Files.delete(project.dir.resolve("classes/Engine.class"));
    System.out.println("nazwa w tekście: " + has(project.run("java -cp classes ByName Engine"), "NoClassDefFoundError", "ClassNotFoundException"));
    System.out.println("new Engine(): " + has(project.run("java -cp classes Car"), "NoClassDefFoundError", "ClassNotFoundException"));
}`) },
    15: { prompt: 'Klasa jest, a mimo to pojawia się NoClassDefFoundError. Pokaż dlaczego.', hint: 'Błąd w polu static, a potem druga próba.', solution: A(`static class Settings {
    static final int PORT = Integer.parseInt("osiem"); // zawodzi przy pierwszym użyciu klasy
}

`, `for (int i = 1; i <= 2; i++) {
    try {
        System.out.println(Settings.PORT);
    } catch (ExceptionInInitializerError e) {
        System.out.println(i + ": prawdziwy powód: " + e.getCause().getClass().getSimpleName());
    } catch (NoClassDefFoundError e) {
        System.out.println(i + ": " + e.getClass().getSimpleName() + ", szukaj pierwszego błędu");
    }
}`) },
    16: { prompt: 'Wczytaj klasę z JAR w trakcie działania programu, jak wtyczkę.', hint: 'URLClassLoader i refleksja.', solution: X(`try (Project project = shop();
     URLClassLoader loader = new URLClassLoader(new URL[]{project.dir.resolve("lib/tool.jar").toUri().toURL()})) {
    Class<?> tool = loader.loadClass("Tool");
    System.out.println(tool.getMethod("name").invoke(null));
    loader.close(); // Windows nie usunie otwartego pliku JAR
}`, LIB, URLI) },
    17: { prompt: 'Wczytaj dwie wersje tej samej klasy. Sprawdź, czy to dla Javy ta sama klasa.', hint: 'Dwa osobne URLClassLoader.', solution: X(`try (Project project = new Project()) {
    List<Class<?>> loaded = new ArrayList<>();
    for (String version : List.of("v1", "v2")) {
        project.write("Config.java", "public class Config { public static String version() { return \\"" + version + "\\"; } }");
        project.run("javac -d " + version + " Config.java");
        try (URLClassLoader loader = new URLClassLoader(new URL[]{project.dir.resolve(version).toUri().toURL()}, null)) {
            loaded.add(loader.loadClass("Config"));
            System.out.println(loaded.getLast().getMethod("version").invoke(null));
        }
    }
    System.out.println("ta sama klasa: " + (loaded.get(0) == loaded.get(1))); // nazwa ta sama, wczytana gdzie indziej
}`, '', URLI) },
    18: { prompt: 'Sprawdź, z którego pliku JAR pochodzi klasa.', hint: 'getProtectionDomain().getCodeSource().', solution: X(`try (Project project = shop()) {
    project.write("src/Where.java", program("Where", "System.out.println(Tool.class.getProtectionDomain().getCodeSource().getLocation());"));
    project.run("javac -cp lib/tool.jar -d classes src/Where.java");
    String place = project.run("java -cp classes" + File.pathSeparator + "lib/tool.jar Where").text();
    System.out.println(place.substring(place.lastIndexOf('/') + 1)); // przy dwóch wersjach od razu widać, która wygrała
}`, LIB, F) },
    19: { prompt: 'Znajdź klasę, która jest w dwóch plikach JAR.', hint: 'getResources("Tool.class").', solution: X(`try (Project project = shop()) {
    Files.copy(project.dir.resolve("lib/tool.jar"), project.dir.resolve("lib/tool-old.jar"));
    List<URL> jars = new ArrayList<>();
    for (String name : List.of("tool.jar", "tool-old.jar")) jars.add(project.dir.resolve("lib/" + name).toUri().toURL());
    try (URLClassLoader loader = new URLClassLoader(jars.toArray(URL[]::new), null)) {
        List<String> found = Collections.list(loader.getResources("Tool.class")).stream().map(url -> url.toString().replaceAll(".*/(.*jar)!.*", "$1")).toList();
        System.out.println("Tool.class jest w " + found + ", użyta z " + found.getFirst());
    }
}`, LIB, URLI) },
    20: { prompt: 'Obejrzyj metody skompilowanej klasy bez kodu źródłowego.', hint: 'javap -p.', solution: X(`try (Project project = new Project()) {
    project.write("Price.java", "class Price { private int cents; int total(int count) { return cents * count; } }");
    project.run("javac -d classes Price.java");
    project.run("javap -cp classes -p Price").text().lines().filter(line -> line.startsWith("  ")).forEach(System.out::println); // konstruktor dopisał kompilator
}`) },
    21: { prompt: 'Sprawdź nazwę parametru metody bez opcji -parameters i z nią.', hint: 'getParameters()[0].getName().', solution: X(`try (Project project = new Project()) {
    project.write("Main.java", "class Main { static void buy(int product) { } public static void main(String[] a) throws Exception { System.out.println(Main.class.getDeclaredMethod(\\"buy\\", int.class).getParameters()[0].getName()); } }");
    for (String option : List.of("", "-parameters ")) {
        project.run("javac " + option + "-d classes Main.java");
        System.out.println("[" + option.strip() + "] " + project.run("java -cp classes Main").text()); // Spring dopasowuje po nazwie @PathVariable
    }
}`) },
    22: { prompt: 'Porównaj ślad błędu z informacją o liniach i bez niej.', hint: '-g oraz -g:none.', solution: X(`try (Project project = new Project()) {
    project.write("Main.java", program("Main", "\\nObject o = null;\\no.toString();"));
    for (String option : List.of("-g", "-g:none")) {
        project.run("javac " + option + " -d classes Main.java");
        System.out.println(option + ": " + has(project.run("java -cp classes Main"), "Main.java:3", "Unknown Source"));
    }
}`) },
    23: { prompt: 'Plik zapisano w starym polskim kodowaniu. Skompiluj go poprawnie.', hint: '-encoding windows-1250.', solution: X(`try (Project project = new Project()) {
    Files.write(project.dir.resolve("Main.java"), program("Main", "System.out.println(\\"łódź\\".length());").getBytes("windows-1250"));
    System.out.println("domyślnie UTF-8: " + has(project.run("javac -d classes Main.java"), "unmappable character"));
    project.run("javac -encoding windows-1250 -d classes Main.java");
    System.out.println("z -encoding: długość " + project.run("java -cp classes Main").text());
}`) },
    24: { prompt: 'Podaj programowi argumenty i ustawienie. Sprawdź, co się stanie po zamianie kolejności.', hint: '-D przed nazwą klasy.', solution: X(`try (Project project = new Project()) {
    project.write("Main.java", program("Main", "System.out.println(java.util.List.of(args) + \\" currency=\\" + System.getProperty(\\"currency\\"));"));
    project.run("javac -d classes Main.java");
    System.out.println(project.run("java -Dcurrency=EUR -cp classes Main Ala 5").text());
    System.out.println(project.run("java -cp classes Main Ala 5 -Dcurrency=EUR").text()); // stało się zwykłym argumentem
}`) },
    25: { prompt: 'Uruchom kod bez kompilowania na dysk. Sprawdź, czy powstał plik .class.', hint: 'java Main.java.', solution: X(`try (Project project = new Project()) {
    project.write("Helper.java", "class Helper { static String text() { return \\"z drugiego pliku\\"; } }")
            .write("Main.java", program("Main", "System.out.println(Helper.text());"));
    System.out.println(project.run("java Main.java").text()); // kilka plików naraz: od Javy 22
    System.out.println(files(project.dir));
}`) },
    26: { prompt: 'Lista plików jest za długa na jedną linię. Podaj ją z pliku.', hint: 'javac @sources.txt.', solution: X(`try (Project project = new Project()) {
    List<String> names = new ArrayList<>();
    for (int i = 1; i <= 200; i++) {
        project.write("src/C" + i + ".java", "class C" + i + " { }");
        names.add("src/C" + i + ".java");
    }
    project.write("sources.txt", String.join("\\n", names));
    System.out.println("kod " + project.run("javac -d classes @sources.txt").code() + ", klas " + files(project.dir.resolve("classes")).size());
}`) },
    27: { prompt: 'Sprawdź, których modułów Javy potrzebuje program.', hint: 'jdeps --print-module-deps.', solution: X(`try (Project project = new Project()) {
    project.write("Main.java", program("Main", "System.out.println(java.sql.DriverManager.getLoginTimeout());"));
    project.run("javac -d classes Main.java");
    System.out.println(project.run("jdeps --print-module-deps classes").text()); // z tą listą jlink zbuduje małą Javę do Dockera
}`) },
    28: { prompt: 'Zbuduj JAR z inną klasą dla nowszej Javy.', hint: 'jar … --release 21 -C new .', solution: X(`try (Project project = new Project()) {
    for (String[] part : new String[][]{{"base", "17", "zwykła"}, {"new", "21", "dla Javy 21+"}}) {
        project.write(part[0] + "-src/Text.java", "class Text { static int number() { return " + part[1] + "; } }").write(part[0] + "-src/Main.java", program("Main", "System.out.println(\\"wybrano \\" + Text.number());"));
        project.run("javac --release " + part[1] + " -d " + part[0] + " " + part[0] + "-src/Text.java " + part[0] + "-src/Main.java");
    }
    project.run("jar --create --file app.jar --main-class Main -C base . --release 21 -C new .");
    System.out.println(project.run("java -jar app.jar").text());
    System.out.println(project.run("jar --list --file app.jar").text().lines().filter(name -> name.contains("versions/21/") && name.endsWith(".class")).toList());
}`) },
    29: { prompt: 'Napisz test pakietu: JAR startuje, ma zasób i nie zawiera testów.', hint: 'Sprawdź listę plików w JAR.', solution: X(`try (Project project = new Project()) {
    project.write("src/Main.java", program("Main", "System.out.println(Main.class.getResource(\\"/app.properties\\") != null);")).write("test/MainTest.java", "class MainTest { }");
    project.run("javac -d classes src/Main.java");
    project.run("javac -cp classes -d test-classes test/MainTest.java"); // osobny katalog
    project.write("classes/app.properties", "a=1");
    project.run("jar --create --file app.jar --main-class Main -C classes .");
    List<String> names = project.run("jar --list --file app.jar").text().lines().toList();
    check("startuje i widzi zasób", project.run("java -jar app.jar").text().equals("true"));
    check("ma manifest", names.contains("META-INF/MANIFEST.MF"));
    check("bez testów", names.stream().noneMatch(name -> name.contains("Test")));
}`, `static void check(String name, boolean ok) {
    System.out.println((ok ? "OK   " : "ŹLE  ") + name);
}

`) },
    30: { prompt: 'Cały proces ręcznie: kompilacja z ostrzeżeniami, test, JAR z wersją i uruchomienie.', hint: 'Implementation-Version w manifeście. Klasa musi być w pakiecie.', solution: X(`try (Project project = new Project()) {
    project.write("src/shop/Price.java", "package shop; class Price { static int total(int one, int count) { return one * count; } }")
            .write("src/shop/Main.java", "package shop; " + program("Main", "System.out.println(\\"sklep \\" + Main.class.getPackage().getImplementationVersion() + \\", razem \\" + Price.total(20, 3));"))
            .write("test/shop/PriceTest.java", "package shop; " + program("PriceTest", "if (Price.total(20, 3) != 60) throw new AssertionError();"))
            .write("manifest.txt", "Main-Class: shop.Main\\nImplementation-Version: 1.4.0\\n");
    for (String step : List.of(
            "javac --release 21 -Xlint:all -Werror -d classes src/shop/Price.java src/shop/Main.java",
            "javac -cp classes -d test-classes test/shop/PriceTest.java",
            "java -cp classes" + File.pathSeparator + "test-classes shop.PriceTest",
            "jar --create --file shop-1.4.0.jar --manifest manifest.txt -C classes .",
            "java -jar shop-1.4.0.jar")) {
        Result result = project.run(step);
        System.out.println((result.code() == 0 ? "OK   " : "BŁĄD ") + step.split(" ")[0] + " " + result.text());
        if (result.code() != 0) break;
    }
}`, '', F) },
  },
  quiz: {
    1: Q('B', 'Co zamienia plik .java na .class?', ['java', 'javac', 'jar', 'javap'], 'Litera c pochodzi od „compiler”. Polecenie java uruchamia gotową klasę.'),
    2: Q('D', 'Klasa Main jest w pakiecie shop, a plik to classes/shop/Main.class. Jak ją uruchomić?', ['java -cp classes/shop Main', 'java -cp classes shop/Main.class', 'java classes.shop.Main', 'java -cp classes shop.Main'], 'Na classpath podajesz katalog, od którego zaczynają się pakiety. Nazwa klasy zawiera pakiet.'),
    3: Q('A', '„java -cp classes/shop Main” zgłasza „wrong name: shop/Main”. Co poprawić?', ['Classpath na classes, a nazwę na shop.Main', 'Nazwę pliku na shopMain.class i pakiet', 'Wielkość liter w słowie Main', 'Pakiet w kodzie na Main'], 'Java znalazła plik, ale w środku jest pełna nazwa z pakietem i się nie zgadza.'),
    4: Q('C', 'Co znajduje się na classpath?', ['Tylko pliki .java z projektu', 'Nazwy metod do uruchomienia', 'Katalogi z klasami i pliki JAR', 'Adresy stron z bibliotekami'], 'Kolejność ma znaczenie: Java bierze pierwszą znalezioną klasę.'),
    5: Q('B', '„java -cp lib/tool.jar -jar app.jar”. Co z biblioteką tool?', ['Zostanie dołączona na końcu listy', 'Zostanie pominięta', 'Wczyta się zamiast app.jar', 'Skopiuje się do app.jar'], 'Przy -jar liczy się tylko plik JAR i wpis Class-Path w jego manifeście.'),
    6: Q('D', '„no main manifest attribute, in app.jar”. Jak uruchomić ten plik bez przebudowy?', ['java app.jar', 'java -jar Main app.jar', 'java -main Main app.jar', 'java -cp app.jar Main'], 'Podajesz klasę samodzielnie. Na stałe dodaj --main-class przy tworzeniu JAR.'),
    7: Q('A', 'Czym jest plik JAR?', ['Archiwum ZIP z klasami, zasobami i manifestem', 'Zaszyfrowanym kodem źródłowym z hasłem autora', 'Programem dla systemu Windows', 'Listą poleceń dla kompilatora'], 'Otworzy go nawet program do ZIP-ów. Dlatego hasło w JAR nie jest ukryte.'),
    8: Q('C', 'Class.forName("Engine"), a klasy nie ma. Co się pojawi?', ['NoClassDefFoundError', 'NullPointerException', 'ClassNotFoundException', 'Błąd kompilacji'], 'Nazwa jest zwykłym tekstem, więc kompilator nie mógł jej sprawdzić.'),
    9: Q('B', 'Kod ma new Engine(). Po kompilacji ktoś usunął Engine.class. Co przy uruchomieniu?', ['ClassNotFoundException w main', 'NoClassDefFoundError', 'Kompilacja zacznie się od nowa', 'Pusty obiekt Engine'], 'Klasa była przy kompilacji, a teraz jej nie ma. W śladzie jako przyczyna widać też ClassNotFoundException.'),
    10: Q('D', 'NoClassDefFoundError: „Could not initialize class Settings”, a plik jest. Czego szukasz?', ['Drugiej kopii pliku w JAR', 'Nowszej wersji Javy', 'Literówki w nazwie pakietu', 'Wcześniejszego błędu z bloku static'], 'Pierwsza próba dała ExceptionInInitializerError z prawdziwym powodem. Następne mówią już tylko, że klasa jest zepsuta.'),
    11: Q('A', 'Co robi „lib/*” na classpath?', ['Dodaje wszystkie pliki JAR z katalogu lib', 'Dodaje też luźne klasy .class i podkatalogi', 'Dodaje tylko najnowszy JAR', 'Szuka katalogu o nazwie gwiazdka'], 'Dla luźnych klas podaj sam katalog, bez gwiazdki.'),
    12: Q('C', 'Czemu w Linuksie lepiej pisać -cp "lib/*" w cudzysłowie?', ['Bo ukośnik jest zabroniony', 'Bo Java wymaga cudzysłowu', 'Bo powłoka sama zamieni gwiazdkę na listę plików', 'Bo nazwa lib jest za krótka'], 'Wtedy drugi JAR zostałby potraktowany jako nazwa klasy do uruchomienia.'),
    13: Q('B', 'Skrypt z Linuksa ma -cp classes:lib/a.jar. Co zmienić w Windows?', ['Ukośniki na podwójne', 'Dwukropek na średnik', 'Kropkę na przecinek', 'Nazwę JAR na wielkie litery'], 'W Windows dwukropek należy do nazwy dysku, np. C:. W kodzie użyj File.pathSeparator.'),
    14: Q('D', '„java -cp classes Main -Dport=9090”. Ile wynosi System.getProperty("port")?', ['9090', '0', 'pusty tekst', 'null'], 'Wszystko po nazwie klasy trafia do args. Opcje Javy podaj wcześniej.'),
    15: Q('A', '„java -jar app.jar Ala 5”. Co dostanie main?', ['args = [Ala, 5]', 'args = [app.jar, Ala, 5]', 'args = [-jar, app.jar]', 'Pustą tablicę'], 'Nazwa pliku i opcje Javy nie wchodzą do args.'),
    16: Q('C', 'new File("logo.png") działa w IDE, a w JAR nie. Dlaczego?', ['JAR zmienia nazwy plików na wielkie litery', 'Java nie obsługuje obrazków w JAR', 'W JAR to nie jest osobny plik na dysku', 'Brakuje uprawnień do katalogu'], 'Użyj Main.class.getResourceAsStream("/logo.png"). Działa w obu miejscach.'),
    17: Q('B', 'getResource("/config.txt") i getResource("config.txt"). Czym się różnią?', ['Pierwszy szuka na dysku, drugi w JAR', 'Pierwszy szuka od początku classpath, drugi obok klasy', 'Pierwszy działa tylko w Linuksie', 'Niczym, ukośnik jest pomijany'], 'Dla klasy shop.Main drugi zapis znajdzie shop/config.txt. ClassLoader.getResource zawsze szuka od początku i nie chce ukośnika.'),
    18: Q('D', 'Fat jar: co jest w środku?', ['Kod źródłowy z komentarzami', 'Cała Java z kompilatorem', 'Dwie kopie programu', 'Twoje klasy i klasy bibliotek razem'], 'Jeden plik wystarczy do uruchomienia. Cena: większy rozmiar i możliwe konflikty nazw zasobów.'),
    19: Q('A', 'Po zrobieniu fat jar przestał działać sterownik JDBC. Częsty powód?', ['Pliki META-INF/services nadpisały się', 'Sterownik JDBC nie działa w dużych plikach', 'JAR jest tylko do odczytu', 'Baza wymaga dwóch plików'], 'Kilka bibliotek ma plik o tej samej nazwie. Trzeba je połączyć; w Maven Shade robi to ServicesResourceTransformer.'),
    20: Q('C', 'Jak Spring Boot pakuje biblioteki?', ['Rozpakowuje wszystkie do zwykłych klas w jednym katalogu', 'Pobiera je przy każdym starcie', 'Trzyma całe pliki JAR w środku swojego JAR', 'Zamienia je na jeden plik .class'], 'Zwykła Java nie czyta JAR w JAR, więc Boot dodaje własny program ładujący.'),
    21: Q('B', 'Skąd wiadomo, z którego JAR wczytano klasę?', ['Z nazwy metody main', 'Z java -verbose:class', 'Z rozmiaru pliku .class', 'Z daty utworzenia JAR'], 'Wypisuje każdą klasę i jej źródło. W kodzie: getProtectionDomain().getCodeSource().'),
    22: Q('D', 'Błąd NoSuchMethodError w bibliotece. Co sprawdzić najpierw?', ['Czy metoda main jest publiczna', 'Czy program ma dość pamięci', 'Czy JAR jest podpisany', 'Czy na classpath nie ma dwóch jej wersji'], 'Pierwsza znaleziona wygrywa, a stara może nie mieć tej metody.'),
    23: Q('A', 'Masz tylko plik .class. Jak zobaczyć metody klasy?', ['javap -p', 'javac -d classes', 'jar --create', 'java -version'], 'Opcja -c pokaże też instrukcje. Pełny kod odtworzy dekompilator w IDE.'),
    24: Q('C', 'Kompilacja z -Xlint:all -Werror. Co zmienia -Werror?', ['Ukrywa ostrzeżenia', 'Naprawia błędy automatycznie', 'Ostrzeżenie przerywa budowanie', 'Zapisuje błędy do pliku'], 'Dobre w nowym projekcie. W starym najpierw popraw istniejące ostrzeżenia.'),
    25: Q('B', 'Metoda reflect pokazuje parametr „arg0” zamiast „product”. Czego brakuje?', ['Adnotacji @Name przy parametrze', 'Opcji -parameters', 'Słowa final przy parametrze', 'Pliku manifestu'], 'Spring korzysta z nazw przy @PathVariable i @RequestParam. Wtyczki Spring Boot ustawiają tę opcję same.'),
    26: Q('D', 'Ślad błędu pokazuje „Unknown Source” zamiast numeru linii. Dlaczego?', ['Program działa na serwerze', 'Kod jest za długi', 'Wyjątek jest za stary', 'Klasa jest skompilowana bez danych o liniach'], 'Tak działa -g:none. Domyślnie javac zapisuje numery linii.'),
    27: Q('A', 'Czy javac przyspiesza program, usuwając zbędny kod?', ['Prawie nie, robi to JVM w trakcie działania', 'Tak, opcja -O usuwa zbędny kod i przyspiesza program', 'Tak, dlatego kompilacja trwa długo', 'Nie, bo program zawsze działa tak samo'], 'JVM obserwuje program i najczęściej używane metody zamienia na kod procesora.'),
    28: Q('C', '„unmappable character for encoding UTF-8”. O co chodzi?', ['Nazwa klasy jest za długa', 'Brakuje polskiego słownika', 'Plik zapisano w innym kodowaniu', 'Java nie zna polskich liter'], 'Najlepiej zapisz plik jako UTF-8. Opcja -encoding pomaga, gdy nie możesz go zmienić.'),
    29: Q('B', 'Kod ma w tekście „ł”, a konsola pokazuje „?”. Kompilacja była bez błędu. Gdzie szukać?', ['W nazwie pliku .class', 'W kodowaniu wyjścia konsoli', 'W kolejności classpath', 'W manifeście JAR'], 'Kodowanie źródła i konsoli to dwie osobne sprawy. Sprawdź -Dstdout.encoding=UTF-8 i ustawienie konsoli.'),
    30: Q('D', 'Main-Class: shop.Main dopisano w manifest.txt bez końca linii. Skutek?', ['JAR będzie pusty', 'Java pobierze klasę shop', 'Manifest zapisze się dwa razy', 'Ostatni wpis może zostać pominięty'], 'Format manifestu wymaga końca linii. Bezpieczniej użyć --main-class.'),
    31: Q('A', 'Class-Path: lib/tool.jar w manifeście. Względem czego jest ta ścieżka?', ['Miejsca, w którym leży app.jar', 'Katalogu domowego użytkownika systemu', 'Katalogu z kodem źródłowym', 'Miejsca instalacji Javy'], 'Dlatego przenosząc app.jar, przenieś też katalog lib.'),
    32: Q('C', 'WAR a JAR. Gdzie w WAR są biblioteki?', ['META-INF/services', 'WEB-INF/classes', 'WEB-INF/lib', 'src/main/lib'], 'Klasy programu są w WEB-INF/classes. Uruchamia go serwer, np. Tomcat.'),
    33: Q('B', '„java Main.java” (z końcówką). Co się dzieje?', ['Powstaje Main.class obok kodu', 'Java kompiluje w pamięci i uruchamia', 'Błąd, bo trzeba podać nazwę klasy', 'Otwiera się edytor'], 'Wygodne do prób. Od Javy 22 znajdzie też inne pliki, z których Main korzysta.'),
    34: Q('D', 'Czym różni się JDK od JRE?', ['JDK działa tylko w Linuksie, a JRE wszędzie', 'JRE ma nowsze klasy', 'JDK nie potrafi uruchamiać programów', 'JDK ma też javac, jar i inne narzędzia'], 'Do uruchomienia wystarczy środowisko uruchomieniowe, do budowania potrzeba JDK.'),
    35: Q('A', '„javac” nie jest rozpoznawane, a „java -version” działa. Najpewniej:', ['Jest samo JRE albo PATH wskazuje złe miejsce', 'Projekt nie ma metody main', 'Plik JAR jest uszkodzony', 'Java jest za nowa'], 'Zainstaluj JDK i ustaw PATH na jego katalog bin.'),
    36: Q('C', 'java -version pokazuje 17, a Maven budował Javą 25. Skąd różnica?', ['Maven ma zawsze własną Javę zapisaną w pliku pom.xml', 'Wersja zmienia się po południu', 'Maven korzysta z JAVA_HOME, a konsola z PATH', 'java -version zaokrągla w dół'], 'Sprawdź ./mvnw -version: pokaże używaną Javę.'),
    37: Q('B', 'Klasa skompilowana z --release 17. Na jakiej Javie ruszy?', ['Tylko na 17', 'Na 17 i nowszych', 'Na 17 i starszych', 'Na każdej od 8'], 'Nowsza Java uruchamia starsze klasy. W drugą stronę będzie UnsupportedClassVersionError.'),
    38: Q('D', '-source 17 -target 17 a --release 17. Dlaczego --release jest lepsze?', ['Jest szybsze o połowę', 'Tworzy mniejsze klasy', 'Nie wymaga kompilatora', 'Pilnuje też, by nie użyć nowszych metod Javy'], 'Z samym -target kod z List.getFirst() skompiluje się i padnie dopiero na Javie 17.'),
    39: Q('A', 'Do czego służy jdeps?', ['Pokazuje, z czego korzystają klasy', 'Pobiera brakujące biblioteki z sieci', 'Usuwa klasy nieużywane', 'Zmienia wersję pliku JAR'], 'Lista modułów przyda się jlink, aby zbudować małą Javę do kontenera.'),
    40: Q('C', 'Co jest w pliku META-INF/MANIFEST.MF?', ['Kod wszystkich klas', 'Hasło do uruchomienia', 'Wpisy klucz–wartość, np. Main-Class', 'Lista użytkowników programu'], 'Można tam zapisać też Implementation-Version i odczytać ją w programie.'),
    41: Q('B', 'Program ma wypisać swoją wersję z JAR. Skąd ją wziąć?', ['Z nazwy metody main', 'Z Implementation-Version w manifeście', 'Z numeru wersji Javy', 'Z rozmiaru pliku'], 'getPackage().getImplementationVersion(). Przy uruchomieniu z IDE bywa null, bo nie ma JAR.'),
    42: Q('D', 'Dwie klasy o tej samej nazwie wczytane przez dwa różne ClassLoader-y. Dla Javy to:', ['Ta sama klasa', 'Błąd przy starcie', 'Klasa i jej kopia zapasowa', 'Dwie różne klasy'], 'Stąd dziwny błąd „Config cannot be cast to Config” na serwerach aplikacji.'),
    43: Q('A', 'Ile razy klasa jest wczytywana, gdy tworzysz sto obiektów?', ['Raz', 'Sto razy', 'Dwa razy', 'Zależy od pamięci'], 'Blok static też wykona się tylko raz, przy pierwszym użyciu.'),
    44: Q('C', 'Klasa jest na classpath, ale nikt jej nie używa. Kiedy Java ją wczyta?', ['Zaraz po starcie, razem z resztą', 'Przy zamykaniu programu', 'Zwykle wcale', 'Przed klasą Main'], 'Wczytuje przy pierwszym użyciu. Dlatego brak biblioteki może wyjść dopiero po godzinie działania.'),
    45: Q('B', 'NoClassDefFoundError pojawia się dopiero po kliknięciu „Eksport do PDF”. Dlaczego nie przy starcie?', ['PDF ma osobną Javę, która startuje później', 'Klasy wczytują się przy pierwszym użyciu', 'Start nie zapisuje błędów w logu', 'Kliknięcie usuwa klasę'], 'Po zbudowaniu JAR sprawdź więc także rzadziej używane funkcje.'),
    46: Q('D', 'Plik Main.java ma klasę publiczną Start. Co powie javac?', ['Skompiluje do Main.class', 'Zmieni nazwę klasy', 'Tylko ostrzeże', 'Błąd: klasa publiczna musi mieć nazwę pliku'], 'Klasa bez słowa public może mieć inną nazwę niż plik.'),
    47: Q('A', 'Plik ma trzy klasy. Ile plików .class powstanie?', ['Trzy', 'Jeden', 'Dwa', 'Sześć'], 'Każda klasa dostaje swój plik. Zagnieżdżone mają w nazwie znak dolara, np. Shop$Item.class.'),
    48: Q('C', 'W katalogu jest Shop$1.class. Skąd się wziął?', ['To kopia zapasowa Shop', 'To druga wersja programu', 'Z klasy anonimowej w Shop', 'Z błędu kompilatora'], 'Musi trafić do JAR razem z resztą. Nie usuwaj go „bo dziwny”.'),
    49: Q('B', 'Czemu nie kopiować tylko Main.class na serwer?', ['Serwer wymaga pliku .java', 'Brakuje innych klas, zasobów i bibliotek', 'Main.class działa tylko raz', 'Plik .class jest zaszyfrowany'], 'JAR trzyma całość razem i ma jedną wersję.'),
    50: Q('D', 'Podmieniasz app.jar, gdy program działa. Co może się stać?', ['Program sam przejdzie na nową wersję w kilka sekund', 'Nic, JAR jest cały w pamięci', 'Java zatrzyma podmianę zawsze', 'Dziwne błędy przy wczytywaniu kolejnych klas'], 'Java doczytuje klasy później. Zatrzymaj program, podmień i uruchom.'),
    51: Q('A', 'Program w kontenerze startuje przez „java -jar app.jar”. Gdzie dodać limit pamięci -Xmx?', ['Przed -jar', 'Po app.jar', 'W nazwie pliku JAR', 'W metodzie main'], 'Po nazwie pliku byłby zwykłym argumentem programu. W kontenerze wygodne jest też -XX:MaxRAMPercentage.'),
    52: Q('C', 'Nie możesz zmienić polecenia startu, ale możesz ustawić zmienne. Jak podać opcje Javy?', ['CLASSPATH', 'PATH', 'JAVA_TOOL_OPTIONS', 'MAIN_CLASS'], 'Java sama ją czyta i wypisuje „Picked up JAVA_TOOL_OPTIONS”.'),
    53: Q('B', 'Zmienna CLASSPATH ustawiona na stałe w systemie. Czemu to zły pomysł?', ['Java jej nigdy nie czyta', 'Wpływa na każdy program i trudno to zauważyć', 'Zajmuje dużo pamięci', 'Wyłącza kompilator'], 'Podawaj -cp osobno w każdym poleceniu.'),
    54: Q('D', 'Nie podano -cp ani zmiennej CLASSPATH. Gdzie Java szuka klas?', ['W całym dysku', 'W katalogu instalacji Javy', 'Nigdzie, zgłosi błąd', 'W bieżącym katalogu'], 'Gdy podasz -cp, bieżący katalog przestaje być na liście, chyba że dopiszesz kropkę.'),
    55: Q('A', '„java -cp lib/a.jar Main”, a Main.class leży w bieżącym katalogu. Co się stanie?', ['Nie znajdzie klasy Main', 'Uruchomi Main normalnie', 'Uruchomi klasę z a.jar', 'Skompiluje Main'], 'Dopisz kropkę: -cp .:lib/a.jar (w Windows średnik).'),
    56: Q('C', 'Czy można odzyskać kod z pliku .class?', ['Nie, to zwykłe zera i jedynki', 'Tylko z hasłem autora', 'W dużej części tak, dekompilatorem', 'Tak, razem z komentarzami'], 'Dlatego w kodzie nie trzyma się haseł ani tajnych kluczy.'),
    57: Q('B', 'Co ginie przy kompilacji na pewno?', ['Nazwy klas', 'Komentarze', 'Nazwy metod', 'Pakiety'], 'Nazwy klas i metod muszą zostać, bo inne klasy ich szukają.'),
    58: Q('D', 'Po co obok biblioteki jest plik tool-1.0-sources.jar?', ['Do uruchamiania w Dockerze', 'Dla starszych wersji Javy', 'Zastępuje zwykły JAR przy uruchamianiu', 'IDE pokazuje z niego kod i komentarze'], 'Do działania programu nie jest potrzebny.'),
    59: Q('A', 'Podpisany JAR włożono do fat jar i jest „Invalid signature file digest”. Co pominąć przy pakowaniu?', ['META-INF/*.SF, *.RSA i *.DSA', 'Wszystkie pliki .class', 'Plik MANIFEST.MF', 'Katalog główny'], 'Podpis dotyczył dawnego pliku i do nowego już nie pasuje.'),
    60: Q('C', 'Multi-release JAR. Do czego służy?', ['Trzyma kilka programów naraz', 'Pozwala cofnąć wersję programu', 'Wybiera klasę zależnie od wersji Javy', 'Dzieli JAR na małe pliki'], 'Nowsze klasy leżą w META-INF/versions/21. Używają go głównie biblioteki.'),
    61: Q('B', 'Klasa działa w IDE, a JAR zgłasza brak pliku messages.properties. Pierwszy krok?', ['Zainstalować nową Javę', 'jar --list i sprawdzić, czy plik jest w środku', 'Dodać metodę main', 'Zmienić nazwę JAR'], 'Często winna jest wielkość liter: w JAR „Messages” i „messages” to różne nazwy.'),
    62: Q('D', 'getResource("/Images/logo.png") działa w Windows, a w Linuksie nie. Co podejrzewasz?', ['Brak pakietu graficznego', 'Za duży obrazek', 'Zły ukośnik na początku', 'Katalog nazywa się images'], 'Windows zwykle nie odróżnia wielkości liter w plikach, a Linux i JAR odróżniają.'),
    63: Q('A', 'Co lepiej trzymać poza JAR?', ['Hasła i adresy zależne od serwera', 'Szablony stron', 'Skompilowane klasy', 'Plik manifestu'], 'Ten sam JAR trafia wtedy na każdy serwer, a sekrety nie leżą w archiwum.'),
    64: Q('C', 'Program ma trzy klasy z metodą main w jednym JAR. Którą uruchomi „java -jar”?', ['Pierwszą alfabetycznie', 'Wszystkie po kolei', 'Tę z Main-Class', 'Największą'], 'Inną uruchomisz przez java -cp app.jar shop.Import.'),
    65: Q('B', 'Kompilujesz tylko App.java, a javac tworzy też Calculator.class. Skąd wiedział?', ['Zgadł na podstawie nazwy', 'Znalazł źródło na ścieżce i skompilował', 'Pobrał klasę z internetu', 'Calculator był w manifeście'], 'Szuka na -sourcepath, a bez tej opcji także na classpath.'),
    66: Q('D', 'Kompilacja biblioteki się udała, ale u kolegi jest „cannot find symbol: method total”. Co sprawdzić?', ['Rozmiar monitora', 'Czy ma metodę main', 'Kolejność metod w klasie', 'Którą wersję biblioteki ma na classpath'], 'javap -cp lib/price.jar Price pokaże, jakie metody naprawdę są w jego pliku.'),
    67: Q('A', 'Biblioteka potrzebna do kompilacji, a na serwerze dostarcza ją Tomcat. Co robisz?', ['Dajesz ją na classpath javac, ale nie do WAR', 'Wkładasz ją do WAR i do katalogu Tomcata', 'Usuwasz importy z kodu', 'Kopiujesz jej kod do siebie'], 'W Mavenie to zakres provided, w Gradle compileOnly.'),
    68: Q('C', 'Sterownik PostgreSQL: kod używa tylko java.sql. Kiedy jest potrzebny?', ['Tylko przy kompilacji', 'Wcale', 'Przy uruchomieniu', 'Tylko w testach'], 'W Mavenie: zakres runtime. Dzięki temu nikt przypadkiem nie użyje klas sterownika w kodzie.'),
    69: Q('B', 'JUnit: gdzie powinien być na classpath?', ['Przy kompilacji i uruchamianiu całego programu', 'Tylko przy kompilacji i uruchamianiu testów', 'Nigdzie, jest częścią Javy', 'Tylko w gotowym JAR'], 'Dlatego testy mają osobny katalog i osobną listę bibliotek.'),
    70: Q('D', 'Dwa polecenia javac: jedno dla programu, drugie dla testów. Co musi być na classpath drugiego?', ['Nic, testy są niezależne', 'Tylko plik manifestu', 'Katalog z kodem .java', 'Klasy programu i JUnit'], 'Test woła klasy programu, więc kompilator musi je widzieć.'),
    71: Q('A', 'Windows odmawia usunięcia app.jar. Najczęstszy powód?', ['Działający program trzyma plik otwarty', 'JAR jest za duży, by usunąć go od razu', 'Plik ma polską nazwę', 'Trzeba najpierw usunąć manifest'], 'Znajdź proces poleceniem jps i zatrzymaj swój program. Dlatego czasem nie udaje się też clean.'),
    72: Q('C', 'Co pokaże polecenie jps?', ['Listę bibliotek w JAR', 'Zawartość manifestu', 'Działające programy Javy i ich numery', 'Wersje zainstalowanej Javy'], 'Należy do JDK, tak samo jak javac. Numer przyda się, by zatrzymać właściwy program.'),
    73: Q('B', 'Program po starcie od razu kończy się z „Could not find or load main class”. Co sprawdzasz?', ['Limit pamięci i dysk', 'Nazwę z pakietem i classpath', 'Połączenie z bazą', 'Treść metody main'], 'Javie nie udało się nawet znaleźć klasy, więc kod programu jeszcze nie ruszył.'),
    74: Q('D', 'Tysiące plików do skompilowania, a polecenie jest za długie. Co pomoże?', ['Skrócenie nazw klas do jednej litery', 'Osobne javac dla każdego pliku', 'Usunięcie komentarzy', 'Lista w pliku: javac @sources.txt'], 'Narzędzia budowania robią tak samo pod spodem.'),
    75: Q('A', 'Które polecenie zbuduje JAR z katalogu classes?', ['jar --create --file app.jar -C classes .', 'jar --extract --file app.jar -C classes .', 'javac -jar app.jar classes', 'java --create app.jar classes'], 'Kropka na końcu znaczy „wszystko z tego katalogu”.'),
    76: Q('C', 'Pominięto -C i w JAR jest classes/shop/Main.class. Co z uruchomieniem?', ['Działa, Java pominie classes', 'Działa wolniej', 'Nie znajdzie shop.Main', 'Uruchomi się dwa razy'], 'Pakiety muszą zaczynać się na samej górze archiwum. Sprawdź jar --list.'),
    77: Q('B', 'Rekrutacja: „co robi java -jar app.jar krok po kroku?”. Dobra odpowiedź:', ['Rozpakowuje JAR na dysk, kompiluje i uruchamia', 'Czyta manifest, wczytuje Main-Class, woła main', 'Pyta system o domyślny program', 'Uruchamia pierwszą klasę z listy'], 'Możesz dodać: classpath to ten JAR i jego Class-Path.'),
    78: Q('D', 'Rekrutacja: „czym jest bajtkod?”', ['Kodem dla konkretnego procesora', 'Skompresowanym kodem źródłowym', 'Zapisem testów', 'Instrukcjami dla JVM, takimi samymi w każdym systemie'], 'Dlatego JAR zbudowany w Windows działa w Linuksie.'),
    79: Q('A', 'JAR zbudowany w Windows nie działa w Linuksie. Najmniej prawdopodobny powód?', ['Bajtkod jest inny dla każdego systemu', 'Ścieżka C:\\ wpisana w kodzie', 'Wielkość liter w nazwie zasobu', 'Starsza Java na serwerze'], 'Bajtkod jest wspólny. Pozostałe powody zdarzają się często.'),
    80: Q('C', 'Kompilator zgłasza „warning: [deprecation]”. Co to znaczy?', ['Kod nie zadziała', 'Metoda jest za wolna', 'Metoda jest przestarzała, znajdź następcę', 'Brakuje komentarza'], '„[removal]” jest pilniejsze: metoda ma zniknąć w przyszłej wersji.'),
    81: Q('B', 'Lombok lub MapStruct tworzą kod podczas kompilacji. Dzięki czemu?', ['Zmieniają pliki .java na dysku', 'Są procesorami adnotacji uruchamianymi przez javac', 'Mają własną Javę', 'Działają dopiero w przeglądarce'], 'Od Javy 23 javac nie uruchamia ich już domyślnie, jeśli są tylko na classpath. Trzeba je wskazać, np. -processorpath.'),
    82: Q('D', 'Czy obca biblioteka może wykonać kod podczas kompilacji?', ['Nie, kompilacja tylko czyta pliki', 'Nie, Java to blokuje', 'Tylko w Windows', 'Tak, jako procesor adnotacji'], 'To jeden z powodów, by nie budować nieznanych projektów na komputerze z ważnymi danymi.'),
    83: Q('A', 'Module path a classpath. Co daje moduł (module-info.java)?', ['Sprawdza przy starcie, czy są wymagane moduły', 'Pobiera moduły z internetu', 'Łączy wszystkie klasy w jedną', 'Zastępuje plik JAR'], 'Ukrywa też pakiety, których nie wystawiono. Wiele aplikacji nadal używa zwykłego classpath.'),
    84: Q('C', 'Klasa z java.sql działa, choć nie dodano żadnego JAR. Dlaczego?', ['Pobrała ją przeglądarka', 'Jest wkopiowana do Main', 'Należy do samej Javy', 'Jest w manifeście'], 'Sterownik konkretnej bazy już nie, ten trzeba dołożyć.'),
    85: Q('B', 'Po aktualizacji Javy brakuje pakietu javax.xml.bind. Co się stało?', ['Zmieniono nazwę na java.bind', 'Usunięto go z JDK, trzeba dodać bibliotekę', 'Plik JAR z tym pakietem się zepsuł i trzeba go pobrać', 'Kompilator go pominął'], 'Zniknął w Javie 11. Dziś używa się jakarta.xml.bind z osobnej biblioteki.'),
    86: Q('D', 'Dwa JAR-y: tool-1.0.jar i tool-2.0.jar na classpath. Czy Java ostrzeże?', ['Tak, i wybierze nowszy', 'Tak, i nie wystartuje', 'Tak, ale tylko w Linuksie', 'Nie, użyje klas z pierwszego'], 'Klasy, których brakuje w pierwszym, weźmie z drugiego. Taka mieszanka daje najdziwniejsze błędy.'),
    87: Q('A', 'Jak znaleźć JAR zawierający klasę Tool?', ['Przejrzeć je poleceniem jar --list', 'Zapytać kompilator o adres', 'Po nazwie zawsze widać', 'Uruchomić każdy JAR'], 'W Linuksie: for f in lib/*.jar; do jar --list --file "$f" | grep Tool && echo "$f"; done. W IDE wystarczy wyszukać klasę.'),
    88: Q('C', 'Wielki fat jar 200 MB zmienia się codziennie o jedną klasę. Co to utrudnia?', ['Kompilację programu na laptopie', 'Pisanie testów', 'Wysyłanie i warstwy Dockera', 'Odczyt manifestu'], 'Rozdziel biblioteki i klasy na osobne warstwy. Spring Boot to potrafi.'),
    89: Q('B', 'Skrypt startowy ma „java -jar app-1.3.jar”, a wgrano app-1.4.jar. Skutek?', ['Java uruchomi najnowszy plik', 'Działa stara wersja albo jest brak pliku', 'Oba uruchomią się razem', 'Skrypt sam zmieni numer'], 'Wypisz wersję programu przy starcie, a od razu to zauważysz.'),
    90: Q('D', 'Która para jest prawdziwa?', ['javac → uruchamia, java → pakuje', 'jar → kompiluje, javap → uruchamia', 'jps → tworzy JAR, jdeps → kompiluje', 'javac → kompiluje, jar → pakuje'], 'Do tego java uruchamia, a javap pokazuje budowę klasy.'),
    91: Q('A', 'Najszybszy sposób sprawdzenia, czy JAR jest kompletny?', ['Uruchomić go w pustym katalogu lub kontenerze', 'Porównać rozmiar z wczorajszym', 'Otworzyć go w edytorze tekstu', 'Zbudować go drugi raz'], 'W pustym miejscu nie pomogą mu przypadkowe klasy i pliki z projektu.'),
    92: Q('C', 'W Class-Path manifestu jest literówka i wpisany JAR nie istnieje. Co zrobi Java przy starcie?', ['Zawsze zatrzyma start', 'Pobierze go z sieci', 'Pominie go po cichu', 'Usunie wpis z manifestu'], 'Błąd pojawi się dopiero przy użyciu brakującej klasy.'),
    93: Q('B', 'Co powinno być na classpath wcześniej: twoje klasy czy biblioteki?', ['Biblioteki, bo są większe i ważniejsze', 'Zwykle twoje, wtedy one wygrywają', 'Biblioteki, bo są większe', 'Alfabetycznie'], 'Pozwala to celowo podmienić np. plik ustawień z biblioteki.'),
    94: Q('D', 'Kompilator w programie: ToolProvider.getSystemJavaCompiler() zwraca null. Dlaczego?', ['Kod ma błąd składni', 'Brakuje pliku manifestu', 'Zabrakło pamięci', 'Program działa na Javie bez modułu kompilatora'], 'Małe obrazy uruchomieniowe go nie mają. To zaleta: mniej narzędzi dla włamywacza.'),
    95: Q('A', 'Co najpierw przeczytać przy długim śladzie NoClassDefFoundError?', ['Nazwę klasy i pierwszą przyczynę w logu', 'Ostatnią linię z biblioteki', 'Datę kompilacji', 'Liczbę linii śladu'], 'Nazwa z ukośnikami, np. org/slf4j/Logger, wskazuje brakującą bibliotekę.'),
    96: Q('C', 'NoClassDefFoundError: org/slf4j/LoggerFactory. Co zrobić w projekcie Maven?', ['Napisać własną klasę LoggerFactory', 'Usunąć logowanie z kodu', 'Sprawdzić zależność slf4j-api i jej zakres', 'Zmienić nazwę pakietu'], 'Może mieć zły zakres albo została wykluczona. Pokaże to mvn dependency:tree.'),
    97: Q('B', 'Dlaczego warto znać te polecenia, skoro jest Maven?', ['Bo Maven działa tylko w małych projektach bez testów', 'Bo błędy z serwera mówią właśnie tym językiem', 'Bo Maven nie tworzy plików JAR', 'Bo tak jest szybciej budować duży projekt'], 'Na serwerze często nie ma Mavena, jest tylko java i app.jar.'),
    98: Q('D', 'Która kolejność jest poprawna?', ['jar → javac → java', 'java → jar → javac', 'javac → java -jar → jar', 'javac → jar → java -jar'], 'Kompilacja, pakowanie, uruchomienie. Testy wykonaj przed pakowaniem.'),
    99: Q('A', 'Które zdanie o classpath jest prawdziwe?', ['Podaje się go osobno do kompilacji i uruchomienia', 'Zapisuje się w każdym pliku .class', 'Java sama dopisuje brakujące JAR-y', 'Kolejność wpisów nie ma znaczenia'], 'Stąd zakresy w Mavenie: coś bywa potrzebne tylko w jednym z tych momentów.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Plik JAR zawiera wszystko, więc classpath nie jest już nikomu potrzebny', 'Błędy braku klasy naprawia się ponownym uruchomieniem programu', 'Klasa, miejsce i moment: te trzy pytania wyjaśnią większość błędów', 'Polecenia JDK są tylko dla autorów Mavena i nie trzeba ich znać'], 'Jaka klasa, z którego pliku i czy przy kompilacji, czy przy uruchomieniu.'),
  },
  grafiki: [
    { plik: 'q-brak-klasy', pytania: [8, 9, 10, 95], svg: ['tabele', { title: 'Brak klasy: trzy podobne błędy',
      alt: 'ClassNotFoundException pojawia się przy szukaniu po nazwie. NoClassDefFoundError, gdy klasa zniknęła po kompilacji. Could not initialize class, gdy wcześniej zawiódł blok static.',
      tables: [{ name: 'co się stało', cols: ['komunikat', 'kod', 'co zrobić'], rows: [['ClassNotFoundException', 'Class.forName("…")', 'sprawdź nazwę i classpath'], ['NoClassDefFoundError', 'new Engine()', 'dołóż bibliotekę'], ['Could not initialize class', 'Settings.PORT', 'szukaj pierwszego błędu']], cell: { '0,0': 'no', '1,0': 'no', '2,0': 'no', '0,2': 'ok', '1,2': 'ok', '2,2': 'ok' } }], note: 'W trzecim przypadku plik klasy jest na miejscu.' }] },
    { plik: 'q-jar-cp', pytania: [5, 6, 31], svg: ['tabele', { title: 'Skąd java bierze klasy?',
      alt: 'Przy java -cp liczy się podana lista i nazwa klasy. Przy java -jar liczy się tylko plik i Class-Path z manifestu, a opcja -cp jest pomijana.',
      tables: [{ name: 'dwa sposoby uruchomienia', cols: ['polecenie', 'lista miejsc', 'klasa startowa'], rows: [['java -cp A;B Main', 'A i B', 'Main z polecenia'], ['java -jar app.jar', 'app.jar i Class-Path', 'Main-Class z manifestu'], ['java -cp B -jar app.jar', 'app.jar, B pominięte!', 'Main-Class z manifestu']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'no' } }], note: 'W Linuksie i macOS zamiast ; jest :' }] },
    { plik: 'q-pakiet', pytania: [2, 3, 76], svg: ['tabele', { title: 'package shop, plik classes/shop/Main.class',
      alt: 'Dobre polecenie to java -cp classes shop.Main. Podanie classes/shop albo nazwy bez pakietu kończy się błędem.',
      tables: [{ name: 'próby', cols: ['-cp', 'klasa', 'wynik'], rows: [['classes', 'shop.Main', 'działa'], ['classes/shop', 'Main', 'wrong name: shop/Main'], ['classes', 'Main', 'nie znaleziono klasy']], cell: { '0,2': 'ok', '1,2': 'no', '2,2': 'no' } }], note: 'Katalog z -cp i pakiet razem muszą dać ścieżkę do pliku.' }] },
    { plik: 'q-dwie-wersje', pytania: [22, 86, 93], svg: ['przeplyw', { title: 'Dwie wersje na classpath',
      alt: 'Java pyta najpierw o klasę Tool w tool-1.0.jar i ją znajduje, więc nie zagląda do tool-2.0.jar. Metoda z wersji 2 nie istnieje i pojawia się NoSuchMethodError.',
      steps: [{ code: 'Tool?', lines: ['program', 'szuka klasy'], tone: 'net' }, { code: 'tool-1.0.jar', lines: ['jest!', 'koniec szukania'], tone: 'host' }, { code: 'tool-2.0.jar', lines: ['nikt tu', 'nie zajrzy'], tone: 'host' }, { code: 'NoSuchMethodError', lines: ['metoda jest', 'tylko w 2.0'], tone: 'no' }], note: 'Zostaw jedną wersję. Pilnuje tego Maven i Gradle.' }] },
    { plik: 'q-classpath', pytania: [67, 68, 69, 99], svg: ['tabele', { title: 'Kiedy biblioteka jest potrzebna?',
      alt: 'Jackson jest potrzebny przy kompilacji i uruchomieniu. API serwletów tylko przy kompilacji. Sterownik bazy tylko przy uruchomieniu. JUnit tylko w testach.',
      tables: [{ name: 'dwa momenty', cols: ['biblioteka', 'javac', 'java', 'testy'], rows: [['Jackson', 'tak', 'tak', 'tak'], ['API serwletów', 'tak', 'da ją Tomcat', 'tak'], ['sterownik bazy', 'nie', 'tak', 'tak'], ['JUnit', 'nie', 'nie', 'tak']], cell: { '0,1': 'ok', '0,2': 'ok', '0,3': 'ok', '1,1': 'ok', '1,2': 'host', '1,3': 'ok', '2,1': 'no', '2,2': 'ok', '2,3': 'ok', '3,1': 'no', '3,2': 'no', '3,3': 'ok' } }], note: 'W Mavenie nazywa się to zakresem (scope).' }] },
  ],
};
