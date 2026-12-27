// 10/13 Zmienne srodowiskowe: odczyt i brak, domyslna czy blad, kto widzi zmienna, Docker i serwer, test bez zmieniania systemu, uruchomienie potomnego programu
const { A, J, Q, QUERY } = require('./_10_wspolne.cjs');
const SQLI = 'java.sql.*';
const REQ = `static String require(Map<String, String> env, String name) {
    String value = env.get(name);
    if (value == null || value.isBlank()) throw new IllegalStateException("Ustaw zmienną " + name);
    return value.strip();
}

`;
const X = (klocki, body, importy = []) => A(klocki, body, 'Exception', importy);
const BRAK = 'JAVAQUEST_NIE_MA_TAKIEJ';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Plik z ustawieniami jest wygodny, ale gdzie wpisać hasło na serwerze? Często podaje je system, w zmiennych środowiskowych. Nauczysz się je czytać, sprawdzać i ustawiać.' },
    { naglowek: 'Krok dalej niż plik .properties: zmienne środowiskowe', nowyNaglowek: 'Zmienna środowiskowa', tekst: 'To para nazwa i tekst, którą system daje programowi przy starcie, np. `DB_URL` albo `PATH`. Program czyta ją przez `System.getenv("DB_URL")`.\n\nWartość nie leży w kodzie ani w repozytorium. Każdy serwer ma własną.' },
    { naglowek: 'Zmienna środowiskowa jak hasło przekazane ustnie na miejscu', nowyNaglowek: 'Jak koperta przy wejściu', tekst: 'Pracownik dostaje rano kopertę z dzisiejszymi danymi. Ma ją przez całą zmianę. Gdy ktoś zmieni dane w biurze, w jego kopercie nic się nie zmieni. Nową dostanie dopiero jutro. Program też dostaje zmienne raz, przy starcie.' },
    { naglowek: 'Dwa różne mechanizmy odczytu konfiguracji', nowyNaglowek: 'Dwie podobne metody', tekst: 'Nazwy są podobne, a źródła zupełnie inne:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'getenv czy getProperty?',
      alt: 'getenv czyta zmienne systemu ustawione przed startem programu i nie da się ich zmienić. getProperty czyta parametry Javy podane przez -D i można je zmienić w programie.',
      tables: [{ name: 'dwa źródła', cols: ['pytanie', 'System.getenv', 'System.getProperty'], rows: [['kto daje wartość', 'system, Docker', 'parametr -D i Java'], ['typowa nazwa', 'DB_URL', 'db.url'], ['gdy brak', 'null', 'null'], ['zmiana w programie', 'niemożliwa', 'setProperty'], ['dobre na sekret', 'tak', 'nie, widać w ps']], cell: { '3,1': 'host', '4,1': 'ok', '4,2': 'no' } }], note: 'Obie metody dla braku oddają null, a nie wyjątek.' }] } },
    { naglowek: 'Odczyt istniejącej zmiennej środowiskowej', nowyNaglowek: 'Praktyka: ustaw i odczytaj', tekst: 'Zmienną ustaw przed startem, w tym samym oknie terminala:', kod: `# Linux, macOS
export DB_URL="jdbc:postgresql://localhost:5432/sklep"
java -jar app.jar

# PowerShell
$env:DB_URL = "jdbc:postgresql://localhost:5432/sklep"
java -jar app.jar

// Java
String url = System.getenv("DB_URL");    // null, gdy jej nie ma` },
    { naglowek: 'Wzorzec: fallback na wartość domyślną', nowyNaglowek: 'Praktyka: wartość domyślna', tekst: 'Dobra dla ustawień, bez których program działa rozsądnie:', kod: `Map<String, String> env = System.getenv();

String pageSize = env.getOrDefault("PAGE_SIZE", "20");      // w porządku
String password = env.getOrDefault("DB_PASSWORD", "admin"); // źle: patrz pułapki` },
    { naglowek: 'Ten sam kod, różne źródło wartości', nowyNaglowek: 'Domyślna czy błąd?', tekst: 'Zapytaj: co się stanie, jeśli ktoś zapomni o tej zmiennej?', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Zapomniana zmienna: co ma zrobić program?',
      alt: 'Dla liczby wierszy na stronie wystarczy wartość domyślna. Brak adresu bazy, hasła lub nazwy środowiska powinien zatrzymać program na starcie.',
      tables: [{ name: 'zmienna', cols: ['nazwa', 'gdy jej brak', 'dlaczego'], rows: [['PAGE_SIZE', 'użyj 20', 'nikomu nie szkodzi'], ['LOG_LEVEL', 'użyj INFO', 'nikomu nie szkodzi'], ['DB_URL', 'zatrzymaj start', 'zła baza to złe dane'], ['DB_PASSWORD', 'zatrzymaj start', 'domyślne hasło zna każdy']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'no', '3,1': 'no' } }], note: 'Błąd na starcie jest tani. Zła baza jest droga.' }] } },
    { naglowek: 'Zmienne ustalone przy starcie JVM i bezpieczne przeglądanie', nowyNaglowek: 'Kto widzi zmienną', tekst: 'Zmienne dostaje program i wszystkie programy, które on uruchomi. Nie zobaczy ich inne, wcześniej otwarte okno terminala.\n\n`System.getenv()` bez nazwy oddaje mapę tylko do odczytu. Nie wypisuj jej całej: są w niej hasła.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Docker: `docker run -e DB_URL=…` albo `environment:` w Compose.\n- Serwer Linux: plik `EnvironmentFile` usługi systemd.\n- GitHub Actions: sekrety podane do kroku jako zmienne.\n- Spring Boot: `SPRING_DATASOURCE_URL` ustawia `spring.datasource.url`.' },
    { naglowek: 'Pułapka: fallback zamiast fail-fast dla krytycznego sekretu', nowyNaglowek: 'Pułapki', tekst: '- Domyślne hasło w kodzie: na serwerze nikt nie zauważy, że zmiennej brakuje.\n- Zmienna pusta to nie brak: `getOrDefault` odda pusty tekst.\n- Zmiana w panelu systemu nie dociera do działającego IDE ani programu.\n- Bez `export` w Linuksie program zmiennej nie zobaczy.\n- Wielkość liter: w Linuksie `db_url` i `DB_URL` to dwie zmienne.\n- Wszystkie wartości to teksty. `"8080"` trzeba zamienić na liczbę.' },
    { naglowek: 'getOrDefault użyty dla krytycznego sekretu produkcyjnego', nowyNaglowek: 'Źle: ciche zastępstwo', tekst: 'Literówka w nazwie na serwerze i program działa na pustej bazie w pamięci:', kod: `String url = System.getenv().getOrDefault("DB_URL", "jdbc:h2:mem:test");
String password = System.getenv().getOrDefault("DB_PASSWORD", "admin");
// zamówienia klientów znikną przy pierwszym restarcie` },
    { naglowek: 'Poprawka: fail-fast dla wymaganego sekretu', nowyNaglowek: 'Dobrze: jasny błąd na starcie', tekst: 'Metoda dostaje mapę, więc w teście podasz własną:', kod: `static String require(Map<String, String> env, String name) {
    String value = env.get(name);
    if (value == null || value.isBlank()) {
        throw new IllegalStateException("Ustaw zmienną " + name);   // nazwa, nigdy wartość
    }
    return value.strip();
}

String url = require(System.getenv(), "DB_URL");` },
    { naglowek: 'Kiedy getOrDefault, kiedy fail-fast', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Ustawienie z rozsądną wartością: `getOrDefault`.\n- Adres bazy, hasło, klucz: `require` i zatrzymanie startu.\n- Dużo ustawień bez sekretów: plik, a zmienne tylko dla różnic.\n- Duża firma i wiele sekretów: magazyn sekretów, np. Vault.' },
    { naglowek: 'Podsumowanie', tekst: 'Zmienne środowiskowe podaje system, zanim program ruszy. Czytaj je raz, na starcie, i sprawdzaj. Brak czegoś ważnego ma zatrzymać program, a nie zostać po cichu zastąpiony.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Sprawdź, czy istnieje zmienna PATH, i policz jej części. Nie wypisuj całej.', hint: 'Części rozdziela File.pathSeparator.', solution: X('', `String path = System.getenv("PATH");
System.out.println("PATH jest: " + (path != null));
System.out.println("ma wiele części: " + (path.split(Pattern.quote(File.pathSeparator)).length > 1));`, ['java.io.File', 'java.util.regex.Pattern']) },
    2: { prompt: 'Odczytaj zmienną, której nie ma. Co dostaniesz?', hint: 'Bez wyjątku.', solution: X('', `String value = System.getenv("${BRAK}");
System.out.println(value); // null
System.out.println("długość: " + (value == null ? "nie licz, będzie NullPointerException" : value.length()));`) },
    3: { prompt: 'Podaj wartość domyślną dla braku. Sprawdź też pustą zmienną.', hint: 'getOrDefault zastępuje tylko brak.', solution: X('', `Map<String, String> env = Map.of("PAGE_SIZE", "50", "THEME", "");
System.out.println(env.getOrDefault("PAGE_SIZE", "20"));       // 50
System.out.println(env.getOrDefault("LANGUAGE", "pl"));        // pl
System.out.println("[" + env.getOrDefault("THEME", "jasny") + "]"); // []: pusta to nie brak`) },
    4: { prompt: 'Połącz się z bazą ze zmiennej, a gdy jej brak, z lokalną H2. Kiedy to dopuszczalne?', hint: 'Tylko w programie do nauki.', solution: X('', `String url = System.getenv().getOrDefault("JAVAQUEST_CWICZENIE_URL", "jdbc:h2:mem:cwiczenie");
try (Connection connection = DriverManager.getConnection(url)) {
    System.out.println("baza: " + connection.getMetaData().getDatabaseProductName());
}
// w programie dla klientów brak adresu ma zatrzymać start`, [SQLI]) },
    5: { prompt: 'Pokaż różnicę między getProperty i getenv na tej samej nazwie.', hint: 'Ustaw właściwość przez System.setProperty.', solution: X('', `System.setProperty("${BRAK}", "z programu");
System.out.println("getProperty: " + System.getProperty("${BRAK}"));
System.out.println("getenv: " + System.getenv("${BRAK}")); // null: inne źródło
System.clearProperty("${BRAK}");`) },
    6: { prompt: 'Wypisz posortowane nazwy zmiennych z podanej mapy, bez wartości.', hint: 'TreeSet z keySet().', solution: X('', `Map<String, String> env = Map.of("DB_PASSWORD", "Kot-1234", "APP_ENV", "test", "DB_URL", "jdbc:h2:mem:x");
System.out.println(new TreeSet<>(env.keySet())); // same nazwy, bez sekretów
System.out.println("w systemie zmiennych: " + (System.getenv().size() > 3 ? "więcej niż 3" : "mało"));`, ['java.util.TreeSet']) },
    7: { prompt: 'Napisz sprawdzenie, czy JAVA_HOME jest ustawione i wskazuje istniejący katalog.', hint: 'Path.of i Files.isDirectory.', solution: X(`static String check(Map<String, String> env) {
    String home = env.get("JAVA_HOME");
    if (home == null || home.isBlank()) return "brak JAVA_HOME";
    return Files.isDirectory(Path.of(home)) ? "w porządku" : "takiego katalogu nie ma: " + home;
}

`, `System.out.println(check(Map.of()));
System.out.println(check(Map.of("JAVA_HOME", "nie/ma/takiego")));
System.out.println(check(Map.of("JAVA_HOME", System.getProperty("java.home"))));`, ['java.nio.file.Files', 'java.nio.file.Path']) },
    8: { prompt: 'Wybierz zmienne zaczynające się od SHOP_ i zasłoń hasła.', hint: 'startsWith i sprawdzenie nazwy.', solution: X('', `Map<String, String> env = Map.of("SHOP_NAME", "Kubki", "SHOP_DB_PASSWORD", "Kot-1234", "PATH", "/usr/bin");
new TreeMap<>(env).forEach((name, value) -> {
    if (name.startsWith("SHOP_")) System.out.println(name + "=" + (name.matches(".*(PASSWORD|TOKEN|SECRET|KEY).*") ? "***" : value));
});`) },
    9: { prompt: 'Złóż adres bazy z DB_HOST, DB_PORT i DB_NAME. Port ma mieć wartość domyślną.', hint: 'Host i nazwa są wymagane.', solution: X(REQ, `Map<String, String> env = Map.of("DB_HOST", "baza.firma.pl", "DB_NAME", "sklep");
String url = "jdbc:postgresql://" + require(env, "DB_HOST") + ":" + env.getOrDefault("DB_PORT", "5432") + "/" + require(env, "DB_NAME");
System.out.println(url);`) },
    10: { prompt: 'Zrób raport startu: które zmienne są podane, a które wzięto domyślnie.', hint: 'containsKey.', solution: X('', `Map<String, String> env = Map.of("PAGE_SIZE", "50");
Map<String, String> defaults = new LinkedHashMap<>();
defaults.put("PAGE_SIZE", "20");
defaults.put("LANGUAGE", "pl");
defaults.forEach((name, value) -> System.out.println(name + " = " + env.getOrDefault(name, value) + (env.containsKey(name) ? "" : " (domyślna)")));`) },
    11: { prompt: 'Zbuduj fabrykę połączeń z mapy zmiennych. Użyj jej w DAO.', hint: 'Statyczna metoda fromEnv(Map).', solution: X(QUERY + REQ + `record ConnectionFactory(String url, String user, String password) {
    static ConnectionFactory fromEnv(Map<String, String> env) {
        return new ConnectionFactory(require(env, "DB_URL"), require(env, "DB_USER"), env.getOrDefault("DB_PASSWORD", ""));
    }

    Connection open() throws SQLException {
        return DriverManager.getConnection(url, user, password);
    }
}

record PersonDao(ConnectionFactory factory) {
    long count() throws SQLException {
        try (Connection connection = factory.open()) {
            return number(connection, "SELECT COUNT(*) FROM INFORMATION_SCHEMA.USERS");
        }
    }
}

`, `Map<String, String> env = Map.of("DB_URL", "jdbc:h2:mem:z11", "DB_USER", "sa"); // na serwerze: System.getenv()
System.out.println("kont: " + new PersonDao(ConnectionFactory.fromEnv(env)).count());`, [SQLI]) },
    12: { prompt: 'Zamień APP_ENV na enum. Literówka ma zatrzymać program z listą dozwolonych nazw.', hint: 'valueOf rzuca wyjątek, więc go opisz.', solution: X(`enum Environment { DEV, TEST, PROD }

static Environment environment(String text) {
    try {
        return Environment.valueOf(text.strip().toUpperCase(Locale.ROOT));
    } catch (IllegalArgumentException e) {
        throw new IllegalStateException("APP_ENV=" + text + ", dozwolone: " + Arrays.toString(Environment.values()));
    }
}

`, `System.out.println(environment("prod "));
try {
    environment("prodd");
} catch (IllegalStateException e) {
    System.out.println(e.getMessage());
}`, ['java.util.Locale', 'java.util.Arrays']) },
    13: { prompt: 'Napisz require: brak, pusta i same spacje dają ten sam jasny błąd.', hint: 'null albo isBlank().', solution: X(REQ, `Map<String, String> env = Map.of("A", "wartość", "B", "", "C", "   ");
for (String name : List.of("A", "B", "C", "D")) {
    try {
        System.out.println(name + ": " + require(env, name));
    } catch (IllegalStateException e) {
        System.out.println(e.getMessage());
    }
}`) },
    14: { prompt: 'Hasło: na DEV może być domyślne, na PROD musi być podane.', hint: 'Najpierw ustal środowisko, a jego brak traktuj jak PROD.', solution: X(REQ, `for (Map<String, String> env : List.of(Map.of("APP_ENV", "dev"), Map.<String, String>of(), Map.of("DB_PASSWORD", "Kot-1234"))) {
    boolean dev = env.getOrDefault("APP_ENV", "prod").equals("dev"); // zapomniana nazwa = ostrzejsze zasady
    try {
        String password = dev ? env.getOrDefault("DB_PASSWORD", "lokalne") : require(env, "DB_PASSWORD");
        System.out.println((dev ? "dev" : "prod") + ": hasło jest, znaków więcej niż 0: " + !password.isEmpty());
    } catch (IllegalStateException e) {
        System.out.println("prod: " + e.getMessage());
    }
}`) },
    15: { prompt: 'Sprawdź trzy wymagane sekrety i pokaż wszystkie braki naraz.', hint: 'Zbierz listę, potem rzuć jeden wyjątek.', solution: X('', `Map<String, String> env = Map.of("DB_PASSWORD", "x", "MAIL_TOKEN", " ");
List<String> missing = new ArrayList<>();
for (String name : List.of("DB_PASSWORD", "MAIL_TOKEN", "PAYMENT_KEY")) if (env.getOrDefault(name, "").isBlank()) missing.add(name);
System.out.println(missing.isEmpty() ? "start" : "Ustaw zmienne: " + String.join(", ", missing));`) },
    16: { prompt: 'Odczytaj rozmiar puli jako liczbę od 1 do 50.', hint: 'Osobne opisy dla tekstu i dla zakresu.', solution: X(`static int poolSize(Map<String, String> env) {
    String text = env.getOrDefault("DB_POOL_SIZE", "10").strip();
    int size;
    try {
        size = Integer.parseInt(text);
    } catch (NumberFormatException e) {
        throw new IllegalStateException("DB_POOL_SIZE to nie liczba: " + text);
    }
    if (size < 1 || size > 50) throw new IllegalStateException("DB_POOL_SIZE ma być od 1 do 50, a jest " + size);
    return size;
}

`, `System.out.println(poolSize(Map.of()));
for (String text : List.of("20", "dużo", "5000")) {
    try {
        System.out.println(poolSize(Map.of("DB_POOL_SIZE", text)));
    } catch (IllegalStateException e) {
        System.out.println(e.getMessage());
    }
}`) },
    17: { prompt: 'Odczytaj czas zapisany jak 30s, 5m lub 2h.', hint: 'Duration.parse przyjmuje PT30S.', solution: X(`static Duration time(String text) {
    if (!text.matches("[0-9]+[smh]")) throw new IllegalStateException("Podaj czas jak 30s, 5m lub 2h, a jest: " + text);
    return Duration.parse("PT" + text.toUpperCase(Locale.ROOT));
}

`, `for (String text : List.of("30s", "5m", "2h", "30")) {
    try {
        System.out.println(text + " to " + time(text).toSeconds() + " sekund");
    } catch (IllegalStateException e) {
        System.out.println(e.getMessage()); // sama liczba bez jednostki to zgadywanka
    }
}`, ['java.time.Duration', 'java.util.Locale']) },
    18: { prompt: 'Zrób usługę, która nie czyta zmiennych. Pokaż dwa testy z różnymi wartościami.', hint: 'Limit w konstruktorze.', solution: X(`record CartService(int maxItems) { // nie wie, skąd jest liczba
    String add(int current, int more) {
        return current + more <= maxItems ? "dodano" : "limit " + maxItems;
    }
}

`, `System.out.println(new CartService(5).add(4, 2));  // limit 5
System.out.println(new CartService(10).add(4, 2)); // dodano
CartService real = new CartService(Integer.parseInt(System.getenv().getOrDefault("CART_LIMIT", "20"))); // tylko start programu
System.out.println("usługa gotowa: " + (real.maxItems() > 0));`) },
    19: { prompt: 'Znajdź literówkę: wypisz zmienne SHOP_, których program nie zna.', hint: 'Porównaj ze zbiorem znanych nazw.', solution: X('', `Set<String> known = Set.of("SHOP_NAME", "SHOP_DB_URL");
Map<String, String> env = new TreeMap<>(Map.of("SHOP_NAME", "Kubki", "SHOP_DB_ULR", "jdbc:…", "PATH", "/bin"));
for (String name : env.keySet()) if (name.startsWith("SHOP_") && !known.contains(name)) System.out.println("nieznana zmienna: " + name);`, ['java.util.Set']) },
    20: { prompt: 'Ustal kolejność: parametr -D, zmienna, wartość domyślna. Zamień nazwę db.url na DB_URL.', hint: 'replace i toUpperCase(Locale.ROOT).', solution: X(`static String find(String key, Map<String, String> env, String defaultValue) {
    String fromParameter = System.getProperty(key);
    if (fromParameter != null) return fromParameter + " (-D)";
    String name = key.replace('.', '_').toUpperCase(Locale.ROOT); // ROOT: w tureckim i daje İ
    return env.containsKey(name) ? env.get(name) + " (" + name + ")" : defaultValue + " (domyślna)";
}

`, `System.out.println(find("shop.db.url", Map.of(), "lokalna"));
System.out.println(find("shop.db.url", Map.of("SHOP_DB_URL", "serwer"), "lokalna"));
System.setProperty("shop.db.url", "ręczna");
System.out.println(find("shop.db.url", Map.of("SHOP_DB_URL", "serwer"), "lokalna"));
System.clearProperty("shop.db.url");`, ['java.util.Locale']) },
    21: { prompt: 'Uruchom z Javy drugi program z własną zmienną. Sprawdź, że Twój program jej nie dostał.', hint: 'ProcessBuilder.environment().', solution: X('', `Path source = Files.createTempFile("Dziecko", ".java");
try {
    Files.writeString(source, "class Dziecko { public static void main(String[] a) { System.out.println(\\"dziecko widzi: \\" + System.getenv(\\"SKLEP\\")); } }");
    ProcessBuilder builder = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(), source.toString());
    builder.environment().put("SKLEP", "Kubki"); // tylko dla uruchamianego programu
    builder.redirectErrorStream(true);
    Process process = builder.start();
    System.out.println(new String(process.getInputStream().readAllBytes()).strip());
    process.waitFor();
    System.out.println("rodzic widzi: " + System.getenv("SKLEP")); // null
} finally {
    Files.delete(source);
}`, ['java.nio.file.Files', 'java.nio.file.Path']) },
    22: { prompt: 'Uruchom drugi program bez hasła, które ma Twój program.', hint: 'Usuń je z environment() przed startem.', solution: X('', `ProcessBuilder builder = new ProcessBuilder("java", "-version"); // tylko przygotowany, bez uruchamiania
Map<String, String> child = builder.environment();
child.put("DB_PASSWORD", "Kot-1234"); // tak wygląda odziedziczone hasło
int before = child.size();
child.keySet().removeIf(name -> name.matches(".*(PASSWORD|TOKEN|SECRET).*"));
System.out.println("usunięto coś: " + (child.size() < before) + ", hasło dla dziecka: " + child.get("DB_PASSWORD"));
// dziecko domyślnie dostaje kopię wszystkich zmiennych rodzica`) },
    23: { prompt: 'Spróbuj zmienić mapę z System.getenv(). Co się stanie?', hint: 'Mapa jest tylko do odczytu.', solution: X('', `try {
    System.getenv().put("DB_URL", "inna");
} catch (UnsupportedOperationException e) {
    System.out.println("nie da się zmienić zmiennych działającego programu");
}
Map<String, String> copy = new TreeMap<>(System.getenv());
copy.put("DB_URL", "inna"); // zmienia się tylko kopia
System.out.println("w kopii: " + copy.get("DB_URL"));`) },
    24: { prompt: 'Odczytaj plik .env: komentarze, puste linie, cudzysłowy i znak = w wartości.', hint: 'split("=", 2).', solution: X(`static Map<String, String> parse(String file) {
    Map<String, String> values = new LinkedHashMap<>();
    for (String line : file.lines().map(String::strip).toList()) {
        if (line.isEmpty() || line.startsWith("#")) continue;
        String[] parts = line.split("=", 2); // 2: następne znaki = należą do wartości
        if (parts.length < 2) throw new IllegalArgumentException("Zła linia: " + line);
        values.put(parts[0].strip(), parts[1].strip().replaceAll("^\\"(.*)\\"$", "$1"));
    }
    return values;
}

`, `Map<String, String> env = parse("""
        # lokalnie
        SHOP_NAME="Kubki i miski"

        DB_URL=jdbc:postgresql://localhost/sklep?ssl=true
        """);
env.forEach((name, value) -> System.out.println(name + " -> " + value));
// Java sama nie czyta pliku .env. Robi to Docker Compose albo dodatkowa biblioteka`) },
    25: { prompt: 'Wczytaj sekret z pliku wskazanego przez DB_PASSWORD_FILE. Usuń końcowy Enter.', hint: 'Tak działają sekrety w Dockerze.', solution: X(`static String secret(Map<String, String> env, String name) throws IOException {
    String file = env.get(name + "_FILE");
    if (file != null) return Files.readString(Path.of(file)).strip(); // echo dopisuje Enter
    String value = env.get(name);
    if (value == null) throw new IllegalStateException("Ustaw " + name + " albo " + name + "_FILE");
    return value;
}

`, `Path file = Files.createTempFile("sekret", ".txt");
try {
    Files.writeString(file, "Kot-1234\\n");
    System.out.println("znaków z pliku: " + secret(Map.of("DB_PASSWORD_FILE", file.toString()), "DB_PASSWORD").length());
    System.out.println("znaków ze zmiennej: " + secret(Map.of("DB_PASSWORD", "Pies-9"), "DB_PASSWORD").length());
} finally {
    Files.delete(file);
}`, ['java.io.IOException', 'java.nio.file.Files', 'java.nio.file.Path']) },
    26: { prompt: 'Uruchom ten sam kod na trzech bazach: LOCAL, TEST i PROD (wszystkie H2 w pamięci).', hint: 'Lista map zamiast prawdziwych zmiennych.', solution: X(REQ, `for (String name : List.of("local", "test", "prod")) {
    Map<String, String> env = Map.of("DB_URL", "jdbc:h2:mem:sklep_" + name);
    try (Connection connection = DriverManager.getConnection(require(env, "DB_URL"))) {
        System.out.println(name + " -> " + connection.getCatalog());
    }
}`, [SQLI]) },
    27: { prompt: 'Włącz nową funkcję dla części klientów według zmiennej NEW_CART_PERCENT. Ten sam klient ma zawsze ten sam wynik.', hint: 'Math.floorMod(hash, 100).', solution: X(`static boolean enabled(String customer, int percent) {
    return Math.floorMod(customer.hashCode(), 100) < percent; // floorMod: hashCode bywa ujemny
}

`, `int percent = Integer.parseInt(Map.of("NEW_CART_PERCENT", "30").getOrDefault("NEW_CART_PERCENT", "0"));
int count = 0;
for (int i = 0; i < 1000; i++) if (enabled("klient-" + i + "@sklep.pl", percent)) count++;
System.out.println("około 30%: " + (count > 200 && count < 400));
System.out.println("stały wynik: " + (enabled("anna", percent) == enabled("anna", percent)) + ", 0% wyłącza: " + !enabled("anna", 0));`) },
    28: { prompt: 'Przeszukaj log i zasłoń w nim wartości znanych sekretów.', hint: 'replace dla każdej wartości, ale pomiń puste.', solution: X(`static String clean(String line, Map<String, String> env) {
    for (var entry : env.entrySet())
        if (entry.getKey().matches(".*(PASSWORD|TOKEN|SECRET).*") && !entry.getValue().isBlank()) line = line.replace(entry.getValue(), "***");
    return line;
}

`, `Map<String, String> env = Map.of("DB_PASSWORD", "Kot-1234", "API_TOKEN", "", "SHOP_NAME", "Kubki");
System.out.println(clean("Kubki: błąd logowania, adres ?password=Kot-1234", env));
// pusty sekret bez sprawdzenia wstawiłby *** między wszystkie litery`) },
    29: { prompt: 'Pokaż, że program ma zmienne z chwili startu: porównaj dwa odczyty i zapisz, co zrobić po zmianie.', hint: 'Wynik nie zmieni się w trakcie działania.', solution: X('', `String first = System.getenv("PATH");
Thread.sleep(50); // w tym czasie ktoś mógłby zmienić ustawienia systemu
System.out.println("bez zmian: " + first.equals(System.getenv("PATH")));
// po zmianie zmiennej uruchom ponownie program, a wcześniej także terminal lub IDE, które go startują`) },
    30: { prompt: 'Złóż start sklepu: wymagane zmienne, liczby z zakresem, środowisko, wszystkie błędy naraz, bezpieczny wydruk i połączenie.', hint: 'Połącz zadania 12, 15, 16 i 11.', solution: X(`enum Environment { DEV, TEST, PROD }

record Settings(Environment environment, String url, String user, String password, int poolSize) {
    static Settings from(Map<String, String> env) {
        List<String> problems = new ArrayList<>();
        for (String name : List.of("APP_ENV", "DB_URL", "DB_USER", "DB_PASSWORD")) if (env.getOrDefault(name, "").isBlank()) problems.add("brak " + name);
        Environment environment = null;
        for (Environment candidate : Environment.values()) if (candidate.name().equalsIgnoreCase(env.getOrDefault("APP_ENV", ""))) environment = candidate;
        if (environment == null && !env.getOrDefault("APP_ENV", "").isBlank()) problems.add("nieznane APP_ENV");
        String size = env.getOrDefault("DB_POOL_SIZE", "10");
        if (!size.matches("[1-9]|[1-4][0-9]|50")) problems.add("DB_POOL_SIZE ma być od 1 do 50");
        if (!problems.isEmpty()) throw new IllegalStateException(String.join("; ", problems));
        return new Settings(environment, env.get("DB_URL"), env.get("DB_USER"), env.get("DB_PASSWORD"), Integer.parseInt(size));
    }

    @Override
    public String toString() {
        return environment + ", " + url + ", " + user + ", pula " + poolSize;
    }
}

`, `try {
    Settings.from(Map.of("APP_ENV", "produkcja", "DB_URL", "jdbc:h2:mem:x", "DB_POOL_SIZE", "900"));
} catch (IllegalStateException e) {
    System.out.println("nie startuję: " + e.getMessage());
}
Settings settings = Settings.from(Map.of("APP_ENV", "test", "DB_URL", "jdbc:h2:mem:z30", "DB_USER", "sklep", "DB_PASSWORD", "Kot-1234"));
System.out.println("start: " + settings);
try (Connection connection = DriverManager.getConnection(settings.url(), settings.user(), settings.password())) {
    System.out.println("połączono: " + connection.isValid(1));
}`, [SQLI]) },
  },
  quiz: {
    1: Q('C', 'Co to jest zmienna środowiskowa?', ['Pole static dostępne w całym programie', 'Kolumna w tabeli ustawień', 'Tekst z nazwą, który system daje programowi przy starcie', 'Zmienna, której wartość losuje Java'], 'Ustawia się ją poza kodem, więc na każdym serwerze może być inna. Program czyta ją przez System.getenv.'),
    2: J('B', 'Takiej zmiennej nie ma. Co wypisze:', ['pusty tekst', 'null', 'Błąd', BRAK], 'getenv dla braku oddaje null. Wyjątek zobaczysz dopiero przy użyciu tej wartości.', `System.out.println(System.getenv("${BRAK}"));`),
    3: J('D', 'Co się stanie?', ['Wypisze 0', 'Wypisze null', 'Wypisze pusty tekst', 'NullPointerException'], 'length() wywołano na null. Sprawdź brak od razu po odczycie i podaj w opisie nazwę zmiennej.', `System.out.println(System.getenv("${BRAK}").length());`, [], { ocz: 'BLAD NullPointerException' }),
    4: J('A', 'Zmienna jest, ale pusta. Co wypisze:', ['[]', '[jasny]', '[null]', 'Błąd'], 'getOrDefault patrzy tylko na to, czy klucz istnieje. Pusty tekst uznaje za poprawną wartość.', `Map<String, String> env = Map.of("THEME", "");
System.out.println("[" + env.getOrDefault("THEME", "jasny") + "]");`),
    5: J('C', 'Próba zmiany zmiennych. Jaki będzie skutek?', ['Zmiana w całym systemie', 'Zmiana tylko w programie', 'UnsupportedOperationException', 'Nic, metoda oddaje false'], 'Mapa z getenv() jest tylko do odczytu. Zmienne ustala ten, kto uruchamia program.', `System.getenv().put("DB_URL", "inna");
System.out.println("zmienione");`, [], { ocz: 'BLAD UnsupportedOperationException' }),
    6: J('B', 'Ustawiono właściwość Javy, a czytamy zmienną. Co wypisze:', ['inna', 'null', 'Błąd', 'true'], 'setProperty i getenv to dwa różne zbiory. Ustawiona wartość jest w System.getProperty.', `System.setProperty("${BRAK}", "inna");
System.out.println(System.getenv("${BRAK}"));`),
    7: J('D', 'Liczba w zmiennej ma spację. Co się stanie?', ['Wypisze 8080', 'Wypisze 0', 'Wypisze 80', 'NumberFormatException'], 'parseInt nie pomija spacji. Użyj strip(), a wyjątek zamień na opis z nazwą zmiennej.', `Map<String, String> env = Map.of("PORT", "8080 ");
System.out.println(Integer.parseInt(env.get("PORT")));`, [], { ocz: 'BLAD NumberFormatException' }),
    8: J('A', 'Co wypisze:', ['80801', '8081', '8080', 'Błąd kompilacji'], 'Zmienna to tekst, więc + dokleja znak. Najpierw zamień ją na liczbę.', `Map<String, String> env = Map.of("PORT", "8080");
System.out.println(env.get("PORT") + 1);`),
    9: J('C', 'Nazwa różni się wielkością liter. Co wypisze:', ['test', 'TEST', 'null', 'Błąd'], 'Zwykła mapa i Linux rozróżniają wielkość liter. Na Windowsie System.getenv("path") by zadziałało, więc błąd wyjdzie dopiero na serwerze.', `Map<String, String> env = Map.of("APP_ENV", "test");
System.out.println(env.get("app_env"));`),
    10: J('B', 'W wartości jest znak =. Co wypisze:', ['jdbc:h2:mem:x;MODE', 'jdbc:h2:mem:x;MODE=MySQL', 'MySQL', 'DB_URL'], 'Limit 2 dzieli tylko w pierwszym miejscu. Bez niego adres zostałby ucięty.', `String line = "DB_URL=jdbc:h2:mem:x;MODE=MySQL";
System.out.println(line.split("=", 2)[1]);`),
    11: J('D', 'Wpisano „True”, a kod porównuje przez equals. Co wypisze:', ['true', 'True', 'Błąd', 'false'], 'equals rozróżnia wielkość liter i funkcja po cichu zostaje wyłączona. Użyj equalsIgnoreCase, a nieznane wartości odrzucaj.', `Map<String, String> env = Map.of("NEW_CART", "True");
System.out.println("true".equals(env.get("NEW_CART")));`),
    12: J('A', 'Zmienna przyszła z pliku razem z Enterem. Co wypisze:', ['9', '8', '10', 'Błąd'], 'Znak nowej linii też się liczy, więc baza odrzuci hasło. Przy sekrecie z pliku użyj strip().', `String password = "Kot-1234\\n";
System.out.println(password.length());`),
    13: J('C', 'APP_ENV ma literówkę. Jaki będzie skutek?', ['Wypisze PROD', 'Wypisze null', 'IllegalArgumentException', 'Wypisze DEV'], 'valueOf wymaga dokładnej nazwy. To dobrze: program staje, zamiast pracować ze złymi ustawieniami.', `enum Environment { DEV, PROD }
System.out.println(Environment.valueOf("PRODD"));`, [], { ocz: 'BLAD IllegalArgumentException' }),
    14: Q('B', 'Kiedy program dostaje zmienne środowiskowe?', ['Przy każdym wywołaniu getenv pyta system od nowa', 'Raz, w chwili uruchomienia', 'Co minutę', 'Dopiero po połączeniu z bazą'], 'Zmiana w systemie nie dociera do działającego programu. Trzeba go uruchomić ponownie.'),
    15: Q('D', 'Dodałeś zmienną w panelu Windows, a IDE nadal jej nie widzi. Co zrobić?', ['Zainstalować Javę od nowa', 'Zmienić nazwę zmiennej', 'Dopisać ją do kodu', 'Uruchomić IDE ponownie'], 'Program startowany z IDE dziedziczy zmienne po IDE, a ono ma stary zestaw.'),
    16: Q('A', 'Linux: wpisujesz DB_URL=… w jednej linii, a java -jar app.jar w drugiej. Program jej nie widzi. Czemu?', ['Zabrakło export', 'Java nie czyta zmiennych w Linuksie', 'Nazwa jest za krótka', 'Trzeba zrestartować komputer'], 'Bez export zmienną zna tylko sama powłoka. Można też wpisać wszystko razem: DB_URL=… java -jar app.jar.'),
    17: Q('C', 'export DB_URL=… w jednym oknie terminala. Czy zobaczy ją program z drugiego okna?', ['Tak, bo export działa od razu na cały komputer', 'Tak, po minucie', 'Nie, tylko programy uruchomione z tego okna', 'Nie, export usuwa zmienną'], 'Zmienne przechodzą z rodzica na dziecko. Drugie okno nie jest dzieckiem pierwszego.'),
    18: Q('B', 'Program dostał DB_PASSWORD i uruchamia inny program. Czy tamten zobaczy hasło?', ['Nie, zmienne nigdy nie przechodzą dalej', 'Tak, domyślnie dostaje kopię wszystkich zmiennych', 'Tylko wtedy, gdy oba programy są napisane w Javie', 'Tylko w Windows'], 'Przed startem usuń sekrety z ProcessBuilder.environment(), jeśli nie są tam potrzebne.'),
    19: Q('D', 'Dla której zmiennej wartość domyślna jest złym pomysłem?', ['PAGE_SIZE', 'LOG_LEVEL', 'THEME', 'DB_PASSWORD'], 'Domyślne hasło ukryje brak ustawienia. Do tego zna je każdy, kto widzi kod.'),
    20: Q('A', 'DB_URL domyślnie wskazuje bazę H2 w pamięci. Na serwerze zmienna ma literówkę. Co się stanie?', ['Sklep ruszy, a zamówienia znikną po restarcie', 'Program nie ruszy i od razu poda powód w logu', 'PostgreSQL zmieni nazwę', 'Zmienna poprawi się sama'], 'Nikt nie zobaczy błędu, dopóki nie zniknie praca z całego dnia. Dlatego brak adresu ma zatrzymać start.'),
    21: Q('C', 'Co powinien zawierać błąd „brak ustawienia”?', ['Wszystkie zmienne systemu', 'Hasło, żeby je porównać', 'Nazwę brakującej zmiennej', 'Tylko słowo „błąd”'], 'Osoba wdrażająca od razu wie, co dopisać. Wartości innych zmiennych nie są potrzebne.'),
    22: Q('B', 'Jak testować kod, który potrzebuje DB_URL?', ['Zmieniać zmienne w systemie przed każdym testem', 'Przyjąć Map<String, String> jako parametr i podać własną', 'Zmieniać zmienne w systemie przed każdym testem i po nim', 'Wpisać adres produkcji do testu'], 'Na starcie podasz System.getenv(), a w teście Map.of("DB_URL", …).'),
    23: Q('D', 'Metoda usługi woła System.getenv("LIMIT") w środku. Co jest wadą?', ['getenv działa tylko w metodzie main, w innych klasach odda null', 'Limit nie może być liczbą', 'Usługa zmieni zmienną', 'Ukryta zależność: nie widać jej w konstruktorze i trudno ją testować'], 'Odczytaj raz na starcie, a usłudze podaj gotową liczbę.'),
    24: Q('A', 'Docker: jak podać zmienną przy uruchomieniu?', ['docker run -e DB_URL=… obraz', 'docker run obraz DB_URL', 'docker build --hasło', 'docker push -e'], 'Opcje stoją przed nazwą obrazu. Wszystko po niej trafia do programu jako argumenty.'),
    25: Q('C', 'W Dockerfile jest ENV DB_PASSWORD=Kot. Co jest złe?', ['ENV działa tylko w Compose', 'Zmienna będzie pusta', 'Hasło widzi każdy, kto ma obraz', 'Obraz się nie zbuduje'], 'docker inspect i docker history pokażą je od razu. Sekrety podawaj dopiero przy uruchomieniu.'),
    26: Q('B', 'Plik .env obok compose.yml. Do czego służy?', ['Java wczytuje go sama przy starcie i zamienia na zmienne', 'Compose bierze z niego wartości do ${NAZWA} w pliku yml', 'Szyfruje hasła', 'Zastępuje Dockerfile'], 'Same wpisy w .env nie trafiają automatycznie do kontenera. Potrzebne jest environment: albo env_file:.'),
    27: Q('D', 'Program w Javie uruchomiony z IDE nie widzi wartości z pliku .env. Dlaczego?', ['Plik musi mieć nazwę env.txt', 'Java czyta go tylko nocą', 'W pliku jest za dużo linii', 'Java sama nie czyta takich plików'], 'Ustaw zmienne w konfiguracji uruchamiania IDE albo użyj biblioteki do .env.'),
    28: Q('A', 'Czy plik .env z hasłami wysyłać do Gita?', ['Nie: dodaj go do .gitignore, a wyślij .env.example', 'Tak, bo zaczyna się od kropki i jest ukryty', 'Tak, jeśli repozytorium jest prywatne i ma mało osób', 'Nie, ale można go wysłać na czat'], 'Kropka w nazwie nic nie chroni. Prywatne repozytorium też ma wielu czytelników i kopie.'),
    29: Q('C', 'Spring Boot: która zmienna ustawi spring.datasource.url?', ['spring_url', 'DATASOURCE', 'SPRING_DATASOURCE_URL', 'SPRING.DATASOURCE.URL!'], 'Kropki zamieniasz na podkreślenia i piszesz wielkimi literami. Kodu nie trzeba zmieniać.'),
    30: Q('B', 'Czemu zmienne pisze się zwykle jako DB_URL, a nie db.url?', ['Java nie zna małych liter w nazwach zmiennych', 'Wiele powłok nie pozwala na kropkę w nazwie zmiennej', 'Kropka oznacza hasło', 'To przepis prawa'], 'Wielkie litery i podkreślenia to zwyczaj, który działa wszędzie.'),
    31: Q('D', 'Usługa systemd na serwerze. Gdzie wpisać DB_PASSWORD?', ['W nazwie pliku jar', 'W logu usługi', 'W .bashrc dowolnego użytkownika na tym serwerze', 'W pliku EnvironmentFile z prawami tylko dla właściciela'], 'Usługa nie czyta .bashrc, bo nikt się nie loguje. Plik powinien mieć prawa 600.'),
    32: Q('A', 'Zmienna działa w terminalu, a w zadaniu cron już nie. Dlaczego?', ['cron daje programom bardzo mały zestaw zmiennych', 'cron nie uruchamia Javy, tylko skrypty powłoki', 'Zmienne działają tylko w dzień', 'cron zmienia je na liczby'], 'Podaj zmienne wprost w skrypcie lub pliku, który uruchamia cron. Często brakuje też PATH.'),
    33: Q('C', 'GitHub Actions: gdzie trzymać hasło do testowego serwera?', ['Wprost w pliku workflow, bo widzi go tylko zespół', 'W nazwie gałęzi', 'W sekretach repozytorium, podanych do kroku jako zmienna', 'W komentarzu do commita'], 'W pliku pisze się env: DB_PASSWORD: ${{ secrets.DB_PASSWORD }}. Wartości nie ma w kodzie.'),
    34: Q('B', 'Kto na serwerze Linux może odczytać zmienne działającego programu?', ['Każdy, kto zna adres serwera w Internecie', 'Ten sam użytkownik i administrator (root)', 'Nikt, są szyfrowane', 'Tylko autor kodu'], 'Leżą w /proc/<numer>/environ. Dlatego każdy program powinien mieć własne konto.'),
    35: Q('D', 'Która para jest bezpieczniejsza dla hasła: parametr -D czy zmienna?', ['-D, bo jest krótszy i od razu go widać', '-D, bo widać go od razu', 'Obie są szyfrowane', 'Zmienna, bo parametry widać na liście procesów'], 'Polecenie ps pokazuje całą komendę zwykle każdemu użytkownikowi serwera.'),
    36: Q('A', 'Raport błędu dołącza wszystkie zmienne środowiskowe. Co zrobić?', ['Wyłączyć to albo zasłaniać sekrety', 'Zostawić, bo pomaga w diagnozie', 'Dodać jeszcze hasła z bazy', 'Wysyłać raport dwa razy'], 'Raporty trafiają do zewnętrznych narzędzi i na e-maile. To częsta droga wycieku.'),
    37: Q('C', 'System.out.println(System.getenv()) zostało w kodzie po szukaniu błędu. Co z tego wynika?', ['Nic, to tylko nazwy', 'Program zwolni', 'Hasła są teraz w logu', 'Zmienne się skasują'], 'Usuń linię, wyczyść log i zmień hasła, jeśli log widział ktoś jeszcze.'),
    38: Q('B', 'Dlaczego liczba w zmiennej wymaga sprawdzenia?', ['Bo system zapisuje liczby odwrotnie', 'Bo to zwykły tekst wpisany przez człowieka', 'Bo Java nie zna int', 'Bo zmienne są zawsze puste'], 'Może tam być „dużo”, spacja albo -5. Sprawdź i format, i zakres.'),
    39: Q('D', 'CACHE_TIME=30. Czego brakuje?', ['Hasła', 'Kropki', 'Cudzysłowu', 'Jednostki'], 'Nazwij ją CACHE_TIME_SECONDS albo przyjmuj 30s i 5m.'),
    40: Q('A', 'Jak podać listę adresów w jednej zmiennej?', ['a@x.pl,b@x.pl i podzielić przez split', 'Zmienna sama jest listą', 'Trzy razy ta sama nazwa', 'Nie da się'], 'Zmienna ma jeden tekst. Pamiętaj o strip() i o pustej wartości.'),
    41: Q('C', 'Brak APP_ENV. Jakie środowisko przyjąć?', ['DEV, bo wtedy program najłatwiej uruchomić bez błędów', 'Losowe', 'Zatrzymać start albo przyjąć najostrzejsze zasady', 'Wszystkie naraz'], 'Gdy domyślne jest DEV, zapomniana zmienna wyłączy na produkcji zabezpieczenia.'),
    42: Q('B', 'Trzydzieści ustawień programu, z czego dwa to sekrety. Jak je podzielić?', ['Wszystko w zmiennych, bo tak jest zawsze najprościej', 'Zwykłe w pliku w repozytorium, sekrety w zmiennych', 'Sekrety w pliku, zwykłe w zmiennych', 'Wszystko w kodzie'], 'Plik ma historię i opis. Zmienne zostają dla sekretów i różnic między serwerami.'),
    43: Q('D', 'Która kolejność źródeł jest typowa?', ['Domyślna, plik, zmienna: wygrywa domyślna', 'Losowa', 'Plik zawsze przed parametrem i zmienną, wygrywa plik', 'Parametr, zmienna, plik, domyślna: wygrywa pierwsza znaleziona'], 'Im bliżej uruchomienia podana wartość, tym ważniejsza.'),
    44: Q('A', 'Zmieniasz hasło bazy i zmienną na serwerze. Co jeszcze?', ['Uruchomić program ponownie', 'Zbudować nowy jar', 'Zmienić kod DAO', 'Usunąć tabele'], 'Działający program ma stare hasło w pamięci. Nowe otwarcia połączeń zaczną zawodzić.'),
    45: Q('C', 'Cztery kopie programu uruchamiane po kolei z nowym hasłem. Co będzie w trakcie?', ['Wszystkie zmienią się naraz, w jednej chwili', 'Baza się wyłączy', 'Część kopii ma stare, część nowe hasło', 'Nic, hasło jest wspólne'], 'Dlatego przez chwilę powinny działać oba, np. jako dwa konta bazy.'),
    46: Q('B', 'getenv czy getProperty: skąd weźmiesz wersję Javy, java.version?', ['System.getenv("java.version")', 'System.getProperty("java.version")', 'Z pliku .env', 'Z DriverManager'], 'To wbudowana właściwość Javy, a nie zmienna systemu.'),
    47: Q('D', 'JAVA_HOME ustawione, ale polecenie java uruchamia starą wersję. Dlaczego?', ['JAVA_HOME ma pierwszeństwo dopiero po ponownej instalacji', 'Java nie obsługuje zmiennych', 'Trzeba usunąć stare programy', 'Terminal szuka polecenia w PATH, nie w JAVA_HOME'], 'JAVA_HOME czytają np. Maven i Gradle. Dla polecenia java liczy się kolejność katalogów w PATH.'),
    48: Q('A', 'Program działa u Ciebie, a u koleżanki kończy się NullPointerException przy starcie. Pierwsze podejrzenie?', ['Nie ma ustawionej zmiennej', 'Ma inny monitor', 'Jej baza jest za szybka', 'Zła kolejność importów'], 'Zamiast null daj jasny opis i listę zmiennych w README.'),
    49: Q('C', 'Jak opisać zmienne dla nowej osoby w zespole?', ['Wysłać zrzut ekranu ze zmiennymi z własnego systemu', 'Nie opisywać, sama znajdzie', '.env.example z nazwami, opisem i przykładami bez sekretów', 'Podać tylko liczbę zmiennych'], 'Dodaj, które są wymagane. Taki plik łatwo też porównać ze zbiorem znanych nazw w teście.'),
    50: Q('B', 'Rekrutacja: „co daje trzymanie ustawień w środowisku?”', ['Szybszy SQL', 'Jeden zbudowany program działa wszędzie, a sekretów nie ma w kodzie', 'Brak potrzeby testów', 'Automatyczne kopie bazy i brak potrzeby pisania testów programu'], 'To jedna z zasad dwunastu czynników (12-factor app). Warto znać też wady: brak typów i brak historii.'),
    51: Q('D', 'Co jest wadą zmiennych środowiskowych?', ['Nie działają w Dockerze ani w programach napisanych w Javie', 'Mogą mieć tylko cyfry', 'Trzeba je wpisywać co minutę', 'Nie mają typów, a trudno sprawdzić, kto i kiedy je zmienił'], 'Dlatego sprawdzaj je na starcie, a sposób ustawiania trzymaj w skryptach wdrożenia.'),
    52: Q('A', 'Sekret w pliku wskazanym przez DB_PASSWORD_FILE. Po co taki układ?', ['Wartość nie leży w zmiennych i nie wycieka razem z nimi', 'Plik jest szybszy od pamięci', 'Baza sama czyta plik', 'Hasło może być dłuższe niż milion znaków'], 'Tak działają sekrety Dockera i Kubernetes. Obraz postgres rozumie np. POSTGRES_PASSWORD_FILE.'),
    53: Q('C', 'Sekret z pliku ma 9 znaków, a hasło 8. Skąd dodatkowy?', ['Z szyfrowania', 'Z nazwy pliku', 'Z Entera na końcu pliku', 'Z cudzysłowu w bazie'], 'echo dopisuje nową linię. Użyj strip() w programie albo printf przy zapisie.'),
    54: Q('B', 'Hasło zawiera znak $, a w pliku Compose jest wpisane wprost. Co może się stać?', ['Hasło będzie dłuższe o jeden znak', 'Compose potraktuje $ jako początek zmiennej', 'Nic, $ jest zwykłą literą', 'Compose zaszyfruje hasło'], 'W pliku yml pisze się $$. Najlepiej trzymać tam tylko odwołanie do zmiennej.'),
    55: Q('D', 'Linux: export HASLO="Kot$1234". Co trafi do zmiennej?', ['Kot$1234', 'Błąd', 'Nic', 'Kot234'], 'W podwójnym cudzysłowie $1 to pierwszy argument powłoki, zwykle pusty. Użyj pojedynczych: \'Kot$1234\'.'),
    56: Q('A', 'Wpisałeś export DB_PASSWORD=Kot w terminalu. Gdzie hasło zostało?', ['W historii poleceń powłoki', 'Nigdzie', 'W przeglądarce', 'W pliku jar'], 'Lepiej wczytać je z chronionego pliku albo przez read -s, które nie pokazuje wpisywanych znaków.'),
    57: Q('C', 'Czy zmienna środowiskowa jest zaszyfrowana?', ['Tak, zawsze', 'Tak, w Linuksie', 'Nie, to zwykły tekst w pamięci programu', 'Tylko, gdy ma w nazwie PASSWORD'], 'Chroni przed trafieniem do repozytorium, a nie przed kimś, kto przejął serwer.'),
    58: Q('B', 'Kubernetes: Secret podany jako zmienna. Czy Base64 w pliku Secret chroni hasło?', ['Tak, to szyfrowanie', 'Nie, każdy je odkoduje', 'Tak, przez tydzień', 'Nie, bo Base64 usuwa hasło'], 'Plik Secret z wartością też nie powinien trafić do Gita. Dostęp ograniczają uprawnienia w klastrze.'),
    59: Q('D', 'Która klasa powinna wołać System.getenv()?', ['Każde DAO', 'Klasa User', 'Każda usługa dla siebie', 'Start programu, w jednym miejscu'], 'Wyszukanie „getenv” w projekcie powinno dać jeden plik.'),
    60: Q('A', 'Na starcie sprawdzasz zmienne po połączeniu z bazą. Czemu lepiej wcześniej?', ['Brak zobaczysz od razu, z nazwą, a nie jako błąd sterownika', 'Baza jest wtedy szybsza, bo nie musi sprawdzać loginu', 'Zmienne znikają po połączeniu', 'Tak wymaga JDBC'], '„Ustaw zmienną DB_USER” mówi więcej niż „password authentication failed for user null”.'),
    61: Q('C', 'Zmienna DEBUG=true na produkcji pokazuje klientom pełne błędy. Jak się zabezpieczyć?', ['Zmienić nazwę na DBG', 'Ukryć przycisk', 'Odrzucić ją na starcie, gdy APP_ENV=prod', 'Dopisać drugą zmienną DEBUG2'], 'Niebezpieczne połączenie ustawień powinno zatrzymać program.'),
    62: Q('B', 'env.get("DB_URL") i env.get("DB_URl") w dwóch miejscach. Jak uniknąć literówek?', ['Pisać wolniej i sprawdzać każdą nazwę na głos', 'Odczytać raz do pola rekordu i używać pola', 'Używać krótszych nazw', 'Dodać trzecie miejsce'], 'Literówkę w nazwie pola złapie kompilator, a w tekście nikt.'),
    63: Q('D', 'Co zwróci System.getenv() w dwóch różnych klasach tego samego programu?', ['Różne zmienne dla każdej klasy', 'Tylko pierwsza dostanie wartości', 'null w drugiej', 'Ten sam zestaw'], 'Zmienne należą do całego procesu. Podział na klasy nie ma znaczenia.'),
    64: Q('A', 'Dwa programy na jednym serwerze potrzebują różnych DB_URL. Jak to zrobić?', ['Podać zmienną osobno przy starcie każdego', 'Nie da się na jednym serwerze', 'Zmieniać ją co minutę', 'Użyć jednej wspólnej bazy na siłę'], 'Każdy proces ma własny zestaw: osobne usługi systemd lub kontenery.'),
    65: Q('C', 'Program wymaga 45 zmiennych. Co to może znaczyć?', ['Program jest bardzo bezpieczny i dobrze opisany w README', 'Trzeba dodać jeszcze pięć', 'Część to stałe lub ustawienia, których nikt nie zmienia', 'Baza ma 45 tabel'], 'Zostaw to, co naprawdę różni się między serwerami. Każda zmienna to okazja do pomyłki.'),
    66: Q('B', 'Zmienna usunięta z kodu, ale nadal ustawiona na serwerach. Czy to szkodzi?', ['Program się nie uruchomi', 'Nie od razu, ale myli ludzi i może zawierać sekret', 'Tak, bo Java zgłosi błąd nieużywanej zmiennej', 'Java zgłosi błąd'], 'Sprzątaj razem z kodem. Stare hasło usuń także w bazie.'),
    67: Q('D', 'Test przechodzi u Ciebie, a na serwerze testów nie, bo tam nie ma zmiennej. Jak to naprawić?', ['Usunąć test', 'Uruchamiać testy tylko u siebie', 'Wpisać do testu prawdziwe hasło z serwera produkcyjnego', 'Podać wartości w samym teście, a nie brać ich z systemu'], 'Test nie powinien zależeć od komputera, na którym działa.'),
    68: Q('A', 'Maven: jak uruchomić program z inną zmienną tylko raz, w Linuksie?', ['PORT=9090 ./mvnw spring-boot:run', './mvnw PORT', 'Zmienić pom.xml na chwilę', 'Skasować katalog target'], 'Zapis NAZWA=wartość przed poleceniem dotyczy tylko tego jednego uruchomienia.'),
    69: Q('C', 'PowerShell: $env:PORT = "9090". Jak długo działa?', ['Na zawsze', 'Do końca dnia', 'Do zamknięcia tego okna', 'Przez jedno polecenie'], 'Dla stałego ustawienia użyj panelu systemu albo setx i otwórz nowe okno.'),
    70: Q('B', 'setx DB_URL … w Windows, a w tym samym oknie echo pokazuje pusto. Czemu?', ['setx działa tylko z konta administratora', 'setx zmienia przyszłe okna, a nie bieżące', 'Trzeba usunąć PATH', 'Wartość jest tajna'], 'Otwórz nowe okno terminala. Tak samo uruchom ponownie IDE.'),
    71: Q('D', 'Wartość ma spacje: Kubki i miski. Jak ją ustawić w Linuksie?', ['export NAME=Kubki i miski', 'export NAME (Kubki i miski)', 'Spacje są zakazane', 'export NAME="Kubki i miski"'], 'Bez cudzysłowu do zmiennej trafi samo „Kubki”.'),
    72: Q('A', 'docker run --env-file .env, a w pliku NAME="Kubki". Co zobaczy program?', ['Zwykle "Kubki" razem z cudzysłowem', 'Kubki bez cudzysłowu, zawsze', 'Nic', 'Błąd składni SQL'], 'docker run nie usuwa cudzysłowów z tego pliku, a Compose tak. Ta różnica zaskakuje, więc sprawdź wartość na starcie.'),
    73: Q('C', 'Jak zobaczyć nazwy zmiennych w działającym kontenerze bez pokazywania haseł?', ['docker logs', 'docker push', 'docker exec app env | cut -d= -f1', 'docker rm'], 'Sam env wypisałby też wartości, a one zostają w historii terminala i na zrzutach ekranu.'),
    74: Q('B', 'Zmieniłeś environment: w compose.yml. Czy docker compose restart wystarczy?', ['Tak, restart zawsze wczytuje plik compose.yml od nowa', 'Nie, trzeba docker compose up -d, które utworzy kontener od nowa', 'Tak, po minucie', 'Nie, trzeba usunąć wolumen z bazą'], 'restart uruchamia ten sam kontener ze starymi zmiennymi. Wolumenu nie ruszaj, są w nim dane.'),
    75: Q('D', 'POSTGRES_PASSWORD zmieniono, a baza nadal ma stare hasło. Dlaczego?', ['PostgreSQL nie zna haseł', 'Zmienna musi mieć małe litery', 'Hasło jest za krótkie', 'Działa tylko przy tworzeniu pustej bazy'], 'Dla istniejących danych użyj ALTER ROLE … PASSWORD. Nie kasuj wolumenu, żeby zmienić hasło.'),
    76: Q('A', 'Co lepiej wypisać na starcie?', ['„DB_PASSWORD: ustawione”', 'Pierwsze trzy znaki hasła', 'Hasło zapisane od tyłu', 'Długość i ostatnią literę hasła'], 'Do sprawdzenia, czy zmienna doszła, to wystarczy. Każdy fragment ułatwia zgadywanie.'),
    77: Q('C', 'require(env, "DB_URL") oddaje value.strip(). Czy dla hasła to zawsze dobry pomysł?', ['Tak, bo żadna baza nie pozwala na spacje w haśle', 'Nie, strip() szyfruje', 'Zwykle tak, ale hasło ze spacją na końcu przestałoby pasować', 'Nie, bo strip() usuwa cyfry'], 'Takie hasła są rzadkie. Ustal regułę i opisz ją, zamiast zmieniać po cichu.'),
    78: Q('B', 'Jak sprawdzić na starcie, że DB_PASSWORD to nie wartość z przykładu?', ['Nie da się', 'Odrzucić znane teksty, np. change-me', 'Porównać z nazwą użytkownika', 'Wypisać je w logu'], 'Ludzie kopiują .env.example i zapominają zmienić hasło. Program może to zauważyć.'),
    79: Q('D', 'Kod: if (System.getenv("PROD") != null). Ktoś ustawił PROD=false. Co się stanie?', ['Program uzna, że to nie produkcja', 'Błąd kompilacji', 'Zmienna się usunie', 'Program uzna, że to produkcja'], 'Sprawdzono tylko istnienie, a nie wartość. Lepsza jest jedna zmienna APP_ENV z listą nazw.'),
    80: Q('A', 'IS_PROD, IS_TEST i IS_DEV jako trzy zmienne. Co jest nie tak?', ['Można ustawić dwie naraz albo żadnej', 'Są za krótkie', 'Java ma limit dwóch', 'Trzeba czwartej'], 'Jedna APP_ENV=prod nie dopuszcza sprzecznych stanów.'),
    81: Q('C', 'Zmienna z adresem dostaje wartość od osoby z zewnątrz. Na co uważać?', ['Na długość nazwy i liczbę liter w wartości', 'Na kolor terminala', 'Na wstawianie jej do poleceń powłoki i SQL', 'Na liczbę procesorów'], 'Dane z ustawień też traktuj jak dane: parametry w SQL, a w ProcessBuilder osobne argumenty.'),
    82: Q('B', 'Nowa wersja wymaga MAIL_TOKEN. W jakiej kolejności wdrażać?', ['Najpierw program, potem zmienna', 'Najpierw zmienna na serwerach, potem program', 'Kolejność nie ma znaczenia', 'Usunąć stare zmienne, potem wdrożyć'], 'Stara wersja zignoruje dodatkową zmienną, a nowa bez niej nie ruszy.'),
    83: Q('D', 'Wycofujesz wersję programu do poprzedniej. O czym pamiętać?', ['O zmianie nazwy serwera', 'O usunięciu bazy', 'O nowym jar', 'Czy stara wersja ma jeszcze swoje zmienne'], 'Dlatego starych ustawień nie usuwa się w tym samym wdrożeniu, w którym przestają być potrzebne.'),
    84: Q('A', 'Dlaczego w zadaniach tej lekcji używamy Map.of(…), a nie prawdziwych zmiennych?', ['Wynik jest taki sam na każdym komputerze', 'Map jest szybsza od pytania systemu o zmienne', 'Java 21 nie ma getenv', 'Zmienne są płatne'], 'Tak samo piszemy prawdziwe testy. System.getenv() też oddaje Map<String, String>.'),
    85: Q('C', 'Które ustawienie bezpiecznie ma wartość domyślną?', ['Adres produkcyjnej bazy', 'Klucz do płatności', 'Poziom logowania INFO', 'Hasło administratora'], 'Zapomniany poziom logowania nikomu nie szkodzi. Pozostałe decydują o pieniądzach i danych.'),
    86: Q('B', 'Zmienna DELETE_OLD_ORDERS=true czyści bazę przy starcie. Jaki błąd projektu widzisz?', ['Za długa nazwa, bo zmienna ma najwyżej 10 liter', 'Groźna operacja uruchamia się przy każdym restarcie', 'Brak drugiej zmiennej', 'Żaden'], 'Takie prace uruchamia się osobno i świadomie, a nie przez zapomniane ustawienie.'),
    87: Q('D', 'System.getenv("PATH") w Windows działa też jako "Path". A w Linuksie?', ['Też, zawsze', 'Tak, ale wolniej', 'Zgłosi wyjątek', 'Nie, da null'], 'Windows nie rozróżnia wielkości liter w nazwach zmiennych. Trzymaj się dokładnie jednej pisowni.'),
    88: Q('A', 'Nazwa zmiennej URL czy SHOP_DB_URL: która lepsza?', ['SHOP_DB_URL: mówi, czyj to adres, i nie zderzy się z inną', 'URL, bo krótsza nazwa działa w każdym systemie i programie', 'Obie są takie same', 'Żadna, lepiej X1'], 'Wspólny początek ułatwia też wypisanie ustawień jednego programu.'),
    89: Q('C', 'Czy można odczytać zmienną w polu static final?', ['Nie, kompilator zabrania wywołań w polach static final', 'Tak, i to najlepszy sposób', 'Można, ale brak wyjdzie jako trudny błąd ładowania klasy', 'Tylko w interfejsie'], 'Zobaczysz ExceptionInInitializerError. Odczyt w main daje jasny opis i łatwiejsze testy.'),
    90: Q('B', 'Program napisany w Javie i skrypt w Pythonie mają używać tej samej bazy. Co ułatwią zmienne?', ['Wspólny kod SQL zapisany w jednej klasie Javy', 'Oba przeczytają te same nazwy, bez wspólnego pliku', 'Tłumaczenie Javy na Pythona', 'Nic'], 'Zmienne środowiskowe działają tak samo w każdym języku.'),
    91: Q('D', 'Zamiast hasła chmura daje programowi tymczasowy token na podstawie roli serwera. Co zyskujesz?', ['Dłuższy adres', 'Wolniejsze połączenia', 'Konieczność wpisywania go rano', 'Nie ma stałego sekretu, który może wyciec'], 'Najlepszy sekret to taki, którego nie trzeba przechowywać. Token sam traci ważność.'),
    92: Q('A', 'Skąd wiadomo, że wszystkie serwery mają te same zmienne?', ['Ustawia je jeden skrypt lub szablon wdrożenia', 'Sprawdza to Java', 'Z pamięci administratora, który je kiedyś ustawiał', 'Pilnuje tego baza'], 'Ręczne ustawianie na każdym serwerze kończy się różnicami, których nikt nie widzi.'),
    93: Q('C', 'Zmienna zawiera cały plik JSON na 400 linii. Lepszy pomysł?', ['Podzielić go na 400 osobnych zmiennych z numerami', 'Zakodować go dwa razy', 'Plik podłączony do programu i zmienna z jego ścieżką', 'Wkleić go do kodu'], 'Systemy mają limity długości, a taki tekst trudno poprawić bez błędu.'),
    94: Q('B', 'Która wartość domyślna dla limitu czasu bazy jest rozsądna?', ['Brak limitu', 'Kilka lub kilkanaście sekund', 'Jedna milisekunda', 'Tydzień'], 'Domyślne „bez końca” zawiesi program przy pierwszym kłopocie z siecią.'),
    95: Q('D', 'Zapominasz, które zmienne czyta program. Gdzie sprawdzić najpewniej?', ['W historii poleceń terminala na serwerze produkcyjnym', 'W bazie danych', 'W pliku jar kolegi', 'W jednym rekordzie z ustawieniami, który je wszystkie wczytuje'], 'To zysk z odczytu w jednym miejscu. Rekord jest zawsze zgodny z kodem.'),
    96: Q('A', 'Zmienna ma wartość „null”, wpisaną jako tekst. Czy value == null to wykryje?', ['Nie, to zwykły tekst z czterema literami', 'Tak, to to samo', 'Tak, w Linuksie', 'Nie, ale isBlank() tak'], 'Zdarza się, gdy skrypt wdrożenia nie znajdzie wartości. Możesz odrzucać też ten tekst.'),
    97: Q('C', 'Kto odpowiada za to, że program ma dobre ustawienia?', ['Wyłącznie baza', 'Klient sklepu', 'Osoba wdrażająca je podaje, a program je sprawdza', 'Kompilator'], 'Program nie zgadnie właściwego adresu, ale może nie ruszyć z oczywiście złym.'),
    98: Q('B', 'Co zrobisz najpierw, gdy sekret ze zmiennej trafił do publicznego logu?', ['Usuniesz log i wrócisz do pracy', 'Zmienisz sekret', 'Zmienisz nazwę zmiennej', 'Wyłączysz log na zawsze'], 'Usunięcie nie cofa tego, co ktoś już przeczytał. Potem znajdź i popraw linię, która go wypisała.'),
    99: Q('D', 'Która wersja startu jest najlepsza?', ['getOrDefault dla wszystkiego', 'getenv w każdej klasie', 'Połączenie z bazą, a sprawdzanie zmiennych dopiero po błędzie', 'Odczyt raz, sprawdzenie wszystkich, rekord i dopiero połączenie'], 'Braki widać naraz i zanim program cokolwiek zmieni w bazie.'),
    100: Q('A', 'Które zdanie podsumowuje lekcję?', ['Ustawienia podaje środowisko, a brak ważnego zatrzymuje start', 'Każda zmienna powinna mieć domyślne hasło', 'Zmienne można zmieniać w działającym programie', 'Zmienne środowiskowe szyfrują sekrety, więc można je wypisywać'], 'Chronią przed hasłem w repozytorium, ale nadal trzeba uważać na logi i raporty.'),
  },
  grafiki: [
    { plik: 'q-kto', pytania: [16, 17, 18], svg: ['przeplyw', { title: 'Do kogo dojdzie zmienna po export?',
      alt: 'Zmienna ustawiona przez export w terminalu przechodzi do uruchomionej Javy i dalej do programu, który Java uruchomi. Drugie okno terminala jej nie dostaje.',
      steps: [{ code: 'terminal A', lines: ['export DB_URL=…'], tone: 'net' }, { code: 'java', lines: ['widzi DB_URL'], tone: 'ok' }, { code: 'program z Javy', lines: ['też widzi, także', 'hasła'], tone: 'host' }], note: 'Terminal B otwarty obok nie zobaczy nic.' }] },
    { plik: 'q-start', pytania: [14, 15, 44, 70], svg: ['tabele', { title: 'Zmieniam zmienną. Kto zobaczy nową wartość?',
      alt: 'Działający program, IDE i otwarty terminal mają starą wartość. Nową dostaną dopiero programy uruchomione później.',
      tables: [{ name: 'po zmianie w systemie', cols: ['kto', 'wartość', 'co zrobić'], rows: [['działający program', 'stara', 'uruchom ponownie'], ['otwarte IDE', 'stara', 'uruchom ponownie'], ['otwarty terminal', 'stara', 'otwórz nowe okno'], ['nowe okno i program', 'nowa', 'nic']], cell: { '0,1': 'no', '1,1': 'no', '2,1': 'no', '3,1': 'ok' } }], note: 'Zmienne przechodzą do programu raz, przy starcie.' }] },
    { plik: 'q-pusta', pytania: [2, 4, 96], svg: ['tabele', { title: 'Brak, pusta i „null”',
      alt: 'Dla braku get oddaje null, a getOrDefault wartość domyślną. Dla pustej zmiennej obie metody oddają pusty tekst. Tekst null to zwykłe cztery litery.',
      tables: [{ name: 'zmienna THEME', cols: ['stan', 'get', 'getOrDefault(…, "jasny")', 'isBlank()'], rows: [['nie ma jej', 'null', 'jasny', 'wyjątek'], ['THEME=', '""', '""', 'true'], ['THEME=null', '"null"', '"null"', 'false']], cell: { '0,2': 'ok', '1,2': 'no', '2,2': 'no', '0,3': 'no' } }], note: 'Dlatego require sprawdza null i isBlank().' }] },
    { plik: 'q-docker', pytania: [24, 25, 52, 74], svg: ['tabele', { title: 'Hasło w Dockerze: gdzie je podać?',
      alt: 'ENV w Dockerfile zostaje w obrazie i jest złe. Podanie przy uruchomieniu jest w porządku. Plik z sekretem jest najlepszy, bo nie widać go w docker inspect.',
      tables: [{ name: 'sposób', cols: ['zapis', 'kto zobaczy', 'ocena'], rows: [['ENV w Dockerfile', 'każdy, kto ma obraz', 'źle'], ['docker run -e', 'kto ma dostęp do Dockera', 'w porządku'], ['DB_PASSWORD_FILE', 'kto wejdzie do kontenera', 'najlepiej']], cell: { '0,2': 'no', '1,2': 'ok', '2,2': 'ok' } }], note: 'Zmienne z -e pokazuje docker inspect.' }] },
    { plik: 'q-brak', pytania: [19, 20, 41, 60], svg: ['tabele', { title: 'Literówka: DB_ULR zamiast DB_URL',
      alt: 'Z wartością domyślną program rusza na bazie w pamięci i traci zamówienia po restarcie. Z require zatrzymuje się na starcie i mówi, czego brakuje.',
      tables: [{ name: 'co się stanie', cols: ['kiedy', 'getOrDefault', 'require'], rows: [['wdrożenie', 'rusza, wygląda dobrze', 'stop: Ustaw zmienną DB_URL'], ['cały dzień', 'zapis do pamięci', 'poprawione w minutę'], ['restart', 'zamówienia znikają', 'dane są w bazie']], cell: { '0,1': 'host', '1,1': 'no', '2,1': 'no', '0,2': 'net', '1,2': 'ok', '2,2': 'ok' } }], note: 'Najgorszy błąd to taki, którego nie widać.' }] },
  ],
};
