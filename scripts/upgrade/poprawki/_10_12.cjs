// 10/12 Ustawienia bazy w pliku: Properties i jego pulapki, plik w jar a obok programu, sprawdzenie na starcie, kolejnosc zrodel, sekret poza Gitem
const { A, J, Q, QUERY } = require('./_10_wspolne.cjs');
const IO = ['java.io.*', 'java.util.Properties'];
const SQLI = 'java.sql.*';
const PARSE = `static Properties parse(String text) {
    Properties settings = new Properties();
    try {
        settings.load(new StringReader(text));
    } catch (IOException e) {
        throw new UncheckedIOException(e);
    }
    return settings;
}

`;
const REQ = `static String require(Properties settings, String key) {
    String value = settings.getProperty(key);
    if (value == null || value.isBlank()) throw new IllegalStateException("Brak ustawienia " + key);
    return value.strip();
}

`;
const X = (klocki, body, importy = []) => A(klocki, body, 'Exception', [...IO, ...importy]);
const FILE = ['java.nio.file.Files', 'java.nio.file.Path'];
const PJ = text => `Properties settings = new Properties();
settings.load(new java.io.StringReader("${text}"));
`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Adres i hasło bazy są już w jednej klasie, ale nadal w kodzie. Teraz przeniesiesz je do pliku z ustawieniami. Ten sam program połączy się z inną bazą bez ponownego budowania.' },
    { naglowek: 'Problem: dane logowania na sztywno w kodzie', nowyNaglowek: 'Kod osobno, ustawienia osobno', tekst: 'Kod jest ten sam u Ciebie i na serwerze. Ustawienia są różne: inny adres, login, hasło. Dlatego trzymaj je poza kodem.\n\nW Javie prosty plik to `.properties`: w każdej linii `klucz=wartość`. Czyta go klasa `Properties`.' },
    { naglowek: 'Plik konfiguracyjny jak karta dostępu do czytnika', nowyNaglowek: 'Jak nawigacja w samochodzie', tekst: 'Samochód jest ten sam, a adres wpisujesz przed każdą podróżą. Nikt nie przerabia silnika, żeby pojechać do innego miasta. Program to samochód, a plik z ustawieniami to wpisany adres.' },
    { naglowek: 'Plik na classpath, nie na dysku', nowyNaglowek: 'Gdzie leży plik', tekst: 'Są dwa miejsca i różnią się w praktyce:', kod: '', grafika: { plik: 'co', svg: ['tabele', { title: 'W środku programu czy obok niego?',
      alt: 'Plik w pliku jar nadaje się na wartości domyślne i wymaga przebudowania przy zmianie. Plik obok programu zmieniasz na serwerze i tam trzymasz hasło.',
      tables: [{ name: 'db.properties', cols: ['pytanie', 'w pliku jar', 'na dysku serwera'], rows: [['jak czytać', 'getResourceAsStream', 'Files.newBufferedReader'], ['zmiana adresu', 'nowe budowanie', 'edycja i restart'], ['hasło produkcji', 'nigdy', 'tak, z ochroną pliku'], ['do czego', 'wartości domyślne', 'różnice serwera']], cell: { '1,1': 'host', '1,2': 'ok', '2,1': 'no', '2,2': 'ok' } }], note: 'Plik jar można rozpakować jak zwykły zip.' }] } },
    { naglowek: 'Metoda loadProperties', nowyNaglowek: 'Praktyka: wczytaj plik', tekst: 'Gdy pliku nie ma w programie, dostaniesz `null`, a nie wyjątek. Sprawdź to od razu:', kod: `static Properties load(String name) throws IOException {
    Properties settings = new Properties();
    try (InputStream input = App.class.getClassLoader().getResourceAsStream(name)) {
        if (input == null) throw new FileNotFoundException("Brak pliku " + name);
        settings.load(new InputStreamReader(input, StandardCharsets.UTF_8));   // polskie znaki
    }
    return settings;
}` },
    { naglowek: 'Użycie konfiguracji do zbudowania połączenia', nowyNaglowek: 'Praktyka: od pliku do fabryki', tekst: 'Plik czyta tylko start programu. Dalej idzie gotowa fabryka:', kod: `# db.properties
db.url=jdbc:postgresql://localhost:5432/sklep
db.user=sklep

// start programu
Properties settings = load("db.properties");
ConnectionFactory factory = new ConnectionFactory(
        require(settings, "db.url"),        // brak = czytelny błąd na starcie
        require(settings, "db.user"),
        password);                          // hasło spoza repozytorium` },
    { naglowek: 'Ten sam kod, różna konfiguracja per środowisko', nowyNaglowek: 'Kto ma pierwszeństwo', tekst: 'Wartość może przyjść z kilku miejsc. Ustal kolejność i trzymaj się jej:', grafika: { plik: 'narzedzie', svg: ['tabele', { title: 'Skąd weźmie się db.url?',
      alt: 'Program sprawdza po kolei: parametr -D, zmienną środowiskową, plik na serwerze i wartość domyślną. Wygrywa pierwsza znaleziona, tu plik na serwerze.',
      tables: [{ name: 'od najważniejszego', cols: ['źródło', 'wartość', 'wynik'], rows: [['1. -Ddb.url=…', 'brak', 'szukaj dalej'], ['2. zmienna DB_URL', 'brak', 'szukaj dalej'], ['3. plik na serwerze', 'baza-prod', 'wygrywa'], ['4. domyślna w programie', 'localhost', 'pominięta']], cell: { '2,1': 'ok', '2,2': 'ok' } }], note: 'Podobną kolejność ma Spring Boot.' }] } },
    { naglowek: 'Hasło nigdy w logach jawnym tekstem', nowyNaglowek: 'Sprawdź wszystko na starcie', tekst: 'Lepiej, żeby program nie ruszył, niż żeby padł w nocy przy pierwszym zamówieniu. Na starcie sprawdź, czy są wszystkie klucze i czy liczby są liczbami. Pokaż od razu całą listę braków.\n\nW logu wypisz, z jakich ustawień korzystasz, ale bez haseł.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Spring Boot: `application.properties` lub `application.yml`.\n- Osobne pliki: `application-dev`, `application-prod`.\n- Serwery: hasła w zmiennych środowiskowych albo w magazynie sekretów.\n- W repozytorium leży wzór `db.properties.example` bez haseł.' },
    { naglowek: 'Pułapka: plik .properties w repozytorium Git', nowyNaglowek: 'Pułapki', tekst: '- Plik z prawdziwym hasłem w Gicie. Zostaje w historii nawet po usunięciu.\n- Spacja na końcu linii: zostaje w wartości, więc hasło się nie zgadza.\n- `C:\\temp`: ukośnik i litera `t` zamieniają się w tabulator.\n- Brak klucza daje `null`, a błąd wychodzi dużo później.\n- Plik ma dwie takie same linie: wygrywa ostatnia.\n- Nieznana nazwa środowiska po cichu uruchamia ustawienia domyślne.' },
    { naglowek: 'Hasło wypisane jawnie podczas debugowania', nowyNaglowek: 'Źle: wszystko do logu', tekst: 'Jedna linia i hasło widzi każdy, kto czyta log:', kod: `System.out.println("Ustawienia: " + settings);
// Ustawienia: {db.password=Kot-1234, db.url=jdbc:postgresql://…}

int size = Integer.parseInt(settings.getProperty("pool.size"));
// Cannot parse null string: ale który klucz? w którym pliku?` },
    { naglowek: 'Poprawka: maskowanie hasła w logach', nowyNaglowek: 'Dobrze: jeden obiekt z ustawieniami', tekst: 'Program zna rekord z typami, a nie teksty z pliku. Hasła nie widać:', kod: `record DbSettings(String url, String user, String password, int poolSize) {
    static DbSettings from(Properties settings) {
        return new DbSettings(
                require(settings, "db.url"),
                require(settings, "db.user"),
                require(settings, "db.password"),
                number(settings, "pool.size", 10));      // klucz jest w opisie błędu
    }

    @Override
    public String toString() {
        return "DbSettings[" + url + ", " + user + ", pula " + poolSize + "]";
    }
}` },
    { naglowek: 'Kiedy plik .properties wystarcza', nowyNaglowek: 'Kiedy co wybrać', tekst: '- Wartość taka sama wszędzie: zwykła stała w kodzie.\n- Różni się między serwerami: plik lub zmienna środowiskowa.\n- Sekret: poza repozytorium, z ograniczonym dostępem.\n- Zmienia ją człowiek w trakcie pracy, np. próg rabatu: tabela w bazie i ekran.' },
    { naglowek: 'Podsumowanie', tekst: 'Ustawienia trzymaj poza kodem, a hasła także poza repozytorium. Wczytaj je raz, przy starcie, sprawdź i zamień na obiekt z typami. Brak ustawienia ma zatrzymać program z jasnym opisem.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Wczytaj ustawienia z tekstu i wypisz adres oraz użytkownika.', hint: 'Properties.load przyjmuje też Reader.', solution: X(PARSE, `Properties settings = parse("""
        db.url=jdbc:h2:mem:sklep
        db.user=sa
        """);
System.out.println(settings.getProperty("db.url") + " jako " + settings.getProperty("db.user"));`) },
    2: { prompt: 'Połącz się z bazą danymi z ustawień.', hint: 'Trzy wartości do DriverManager.', solution: X(PARSE, `Properties settings = parse("""
        db.url=jdbc:h2:mem:z2
        db.user=sa
        db.password=
        """);
try (Connection connection = DriverManager.getConnection(settings.getProperty("db.url"), settings.getProperty("db.user"), settings.getProperty("db.password"))) {
    System.out.println("połączono z " + connection.getMetaData().getURL());
}`, [SQLI]) },
    3: { prompt: 'Wczytaj z programu plik, którego nie ma. Zamień null na jasny błąd.', hint: 'getResourceAsStream oddaje null.', solution: X(`static Properties load(String name) throws IOException {
    try (InputStream input = ClassLoader.getSystemResourceAsStream(name)) {
        if (input == null) throw new FileNotFoundException("Brak pliku " + name + " w programie");
        Properties settings = new Properties();
        settings.load(input);
        return settings;
    }
}

`, `try {
    load("nie-ma.properties");
} catch (FileNotFoundException e) {
    System.out.println(e.getMessage());
}`) },
    4: { prompt: 'Wypisz wszystkie ustawienia tak, by hasła i tokeny były zasłonięte.', hint: 'Sprawdź, co zawiera nazwa klucza.', solution: X(PARSE + `static String masked(String key, String value) {
    String name = key.toLowerCase();
    boolean secret = name.contains("password") || name.contains("token") || name.contains("secret");
    return secret ? (value.isEmpty() ? "(puste)" : "***") : value; // zawsze trzy gwiazdki, bez długości hasła
}

`, `Properties settings = parse("""
        db.url=jdbc:h2:mem:x
        db.password=Kot-1234
        api.token=
        """);
for (String key : new TreeSet<>(settings.stringPropertyNames())) System.out.println(key + " = " + masked(key, settings.getProperty(key)));`, ['java.util.TreeSet']) },
    5: { prompt: 'Odczytaj nieobecny klucz na dwa sposoby: z wartością domyślną i bez.', hint: 'getProperty z dwoma argumentami.', solution: X(PARSE, `Properties settings = parse("db.user=sa");
System.out.println(settings.getProperty("db.timeout"));      // null
System.out.println(settings.getProperty("db.timeout", "5")); // 5: tylko gdy każda wartość domyślna jest bezpieczna`) },
    6: { prompt: 'Wczytaj ustawienia „dev” i „test”. Pokaż, że program łączy się z różnymi bazami.', hint: 'Ten sam kod w pętli.', solution: X(PARSE, `Map<String, String> files = new LinkedHashMap<>();
files.put("dev", "db.url=jdbc:h2:mem:sklep_dev");
files.put("test", "db.url=jdbc:h2:mem:sklep_test");
for (var file : files.entrySet()) {
    try (Connection connection = DriverManager.getConnection(parse(file.getValue()).getProperty("db.url"))) {
        System.out.println(file.getKey() + ": " + connection.getCatalog());
    }
}`, [SQLI]) },
    7: { prompt: 'Zamień ustawienia na fabrykę. DAO nie może widzieć Properties.', hint: 'Properties kończy drogę w main.', solution: X(QUERY + PARSE + `record ConnectionFactory(String url, String user, String password) {
    static ConnectionFactory from(Properties settings) {
        return new ConnectionFactory(settings.getProperty("db.url"), settings.getProperty("db.user"), settings.getProperty("db.password", ""));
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

`, `ConnectionFactory factory = ConnectionFactory.from(parse("""
        db.url=jdbc:h2:mem:z7
        db.user=sa
        """));
System.out.println("kont w bazie: " + new PersonDao(factory).count());`, [SQLI]) },
    8: { prompt: 'Zapisz ustawienia do pliku tymczasowego i wczytaj je ponownie. Obejrzyj, co jest w pliku.', hint: 'store dopisuje datę i nie pilnuje kolejności.', solution: X('', `Path file = Files.createTempFile("ustawienia", ".properties");
try {
    Properties settings = new Properties();
    settings.setProperty("sklep.nazwa", "Kubki i miski");
    try (Writer writer = Files.newBufferedWriter(file)) {
        settings.store(writer, "przyklad");
    }
    Properties loaded = new Properties();
    try (Reader reader = Files.newBufferedReader(file)) {
        loaded.load(reader);
    }
    System.out.println("linii " + Files.readAllLines(file).size() + ", takie same: " + loaded.equals(settings)); // komentarz, data i wartość
} finally {
    Files.delete(file);
}`, FILE) },
    9: { prompt: 'Sprawdź, co jest komentarzem, a co wartością.', hint: 'Znak # działa tylko na początku linii.', solution: X(PARSE, `Properties settings = parse("""
        # to jest komentarz
        ! to też
        kolor=#ff0000
        limit=5 # sztuk
        """);
System.out.println(settings.getProperty("kolor")); // #ff0000
System.out.println(settings.getProperty("limit")); // 5 # sztuk: komentarz na końcu linii nie istnieje`) },
    10: { prompt: 'Pokaż spację na końcu wartości. Jak ją wykryć i usunąć?', hint: 'Wypisz długość albo nawiasy.', solution: X(PARSE, `Properties settings = parse("db.user = sa   " + System.lineSeparator() + "db.url=x");
String user = settings.getProperty("db.user");
System.out.println("[" + user + "] długość " + user.length()); // spacje przed wartością znikają, a po niej zostają
System.out.println("[" + user.strip() + "]");`) },
    11: { prompt: 'Sprawdź, co stanie się ze ścieżką C:\\temp w pliku. Podaj dwa poprawne zapisy.', hint: 'Ukośnik zaczyna znak specjalny.', solution: X(PARSE, `String slash = String.valueOf((char) 92); // jeden ukośnik wsteczny
Properties settings = parse("zla=C:" + slash + "temp" + System.lineSeparator()
        + "podwojny=C:" + slash + slash + "temp" + System.lineSeparator()
        + "zwykly=C:/temp");
System.out.println("zla zawiera tabulator: " + settings.getProperty("zla").contains("\\t"));
System.out.println(settings.getProperty("podwojny") + " " + settings.getProperty("zwykly"));`) },
    12: { prompt: 'Wczytaj polskie znaki jako strumień bajtów i jako tekst UTF-8. Porównaj.', hint: 'load(InputStream) zakłada ISO-8859-1.', solution: X('', `byte[] file = "miasto=Łódź".getBytes(StandardCharsets.UTF_8);
Properties bytes = new Properties();
bytes.load(new ByteArrayInputStream(file));
Properties text = new Properties();
text.load(new InputStreamReader(new ByteArrayInputStream(file), StandardCharsets.UTF_8));
System.out.println("bajty: poprawnie " + bytes.getProperty("miasto").equals("Łódź") + ", znaków " + bytes.getProperty("miasto").length());
System.out.println("tekst: poprawnie " + text.getProperty("miasto").equals("Łódź"));`, ['java.nio.charset.StandardCharsets']) },
    13: { prompt: 'Napisz require(klucz). Puste i same spacje też traktuj jak brak.', hint: 'isBlank i nazwa klucza w opisie.', solution: X(PARSE + REQ, `Properties settings = parse("""
        db.url=jdbc:h2:mem:x
        db.user=
        """);
for (String key : List.of("db.url", "db.user", "db.password")) {
    try {
        System.out.println(key + " = " + require(settings, key));
    } catch (IllegalStateException e) {
        System.out.println(e.getMessage());
    }
}`) },
    14: { prompt: 'Pozwól nadpisać plik parametrem -D przy uruchomieniu.', hint: 'System.getProperty(klucz, wartość z pliku).', solution: X(PARSE, `Properties file = parse("db.url=jdbc:h2:mem:z_pliku");
System.out.println(System.getProperty("db.url", file.getProperty("db.url")));
System.setProperty("db.url", "jdbc:h2:mem:z_parametru"); // tak, jakby program ruszył z -Ddb.url=…
System.out.println(System.getProperty("db.url", file.getProperty("db.url")));
System.clearProperty("db.url");`) },
    15: { prompt: 'Zrób rekord DbSettings z hasłem ukrytym w toString().', hint: 'Statyczna metoda from(Properties).', solution: X(PARSE + REQ + `record DbSettings(String url, String user, String password) {
    static DbSettings from(Properties settings) {
        return new DbSettings(require(settings, "db.url"), require(settings, "db.user"), require(settings, "db.password"));
    }

    @Override
    public String toString() {
        return "DbSettings[" + url + ", " + user + ", ***]";
    }
}

`, `System.out.println(DbSettings.from(parse("""
        db.url=jdbc:h2:mem:x
        db.user=sklep
        db.password=Kot-1234
        """)));`) },
    16: { prompt: 'Wczytaj liczbę i czas. Błąd ma podać klucz i złą wartość.', hint: 'Własna metoda number.', solution: X(PARSE + `static int number(Properties settings, String key, int defaultValue) {
    String text = settings.getProperty(key);
    if (text == null) return defaultValue;
    try {
        return Integer.parseInt(text.strip());
    } catch (NumberFormatException e) {
        throw new IllegalStateException(key + ": to nie jest liczba: " + text, e);
    }
}

`, `Properties settings = parse("""
        pool.size=10
        pool.timeoutSeconds=dziesięć
        """);
System.out.println(number(settings, "pool.size", 5) + " " + number(settings, "pool.min", 2)); // 10 2
try {
    number(settings, "pool.timeoutSeconds", 30);
} catch (IllegalStateException e) {
    System.out.println(e.getMessage());
}`) },
    17: { prompt: 'Zrób literówkę w parametrze adresu H2 i opisz błąd bez pokazywania hasła.', hint: 'H2 odrzuca nieznane ustawienia.', solution: X(PARSE, `Properties settings = parse("""
        db.url=jdbc:h2:mem:x;DB_CLOSE_DELAYY=-1
        db.password=Kot-1234
        """);
try (Connection connection = DriverManager.getConnection(settings.getProperty("db.url"), "sa", settings.getProperty("db.password"))) {
    System.out.println("połączono");
} catch (SQLException e) {
    System.out.println("Sprawdź db.url: " + settings.getProperty("db.url") + " (kod " + e.getSQLState() + ")");
}`, [SQLI]) },
    18: { prompt: 'Wybierz plik po nazwie środowiska. Nieznaną nazwę odrzuć.', hint: 'Zbiór dozwolonych nazw chroni też przed „../”.', solution: A(`static final Set<String> KNOWN = new TreeSet<>(Set.of("dev", "test", "prod"));

static String fileFor(String environment) {
    if (!KNOWN.contains(environment)) throw new IllegalArgumentException("Nieznane środowisko '" + environment + "', dozwolone: " + KNOWN);
    return "db-" + environment + ".properties";
}

`, `for (String name : List.of("dev", "prod", "prodd")) {
    try {
        System.out.println(fileFor(name));
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage());
    }
}`, 'Exception', ['java.util.Set', 'java.util.TreeSet']) },
    19: { prompt: 'Połącz dwa pliki: domyślny i serwera. Ten drugi ma pierwszeństwo.', hint: 'Najpierw domyślne, potem putAll.', solution: X(PARSE, `Properties settings = new Properties();
settings.putAll(parse("""
        db.url=jdbc:h2:mem:lokalna
        pool.size=5
        """));
settings.putAll(parse("db.url=jdbc:postgresql://baza/sklep")); // ten sam klucz zastępuje wcześniejszy
System.out.println(settings.getProperty("db.url") + ", pula " + settings.getProperty("pool.size"));`) },
    20: { prompt: 'Zobacz dwie takie same linie w pliku. Napisz sprawdzenie, które je zgłosi.', hint: 'Properties po cichu bierze ostatnią, więc czytaj linie samodzielnie.', solution: X(PARSE, `String file = """
        db.url=jdbc:h2:mem:pierwsza
        pool.size=5
        db.url=jdbc:h2:mem:druga
        """;
System.out.println("wygrywa " + parse(file).getProperty("db.url"));
Set<String> seen = new HashSet<>();
file.lines().filter(line -> !line.isBlank() && !line.startsWith("#")).map(line -> line.split("=", 2)[0].strip())
        .filter(key -> !seen.add(key)).forEach(key -> System.out.println("powtórzony klucz: " + key));`, ['java.util.Set', 'java.util.HashSet']) },
    21: { prompt: 'Znajdź literówki w kluczach: wypisz ustawienia, których program nie zna.', hint: 'Zbiór z pliku minus zbiór znanych.', solution: X(PARSE, `Set<String> known = Set.of("db.url", "db.user", "pool.size");
Set<String> unknown = new TreeSet<>(parse("""
        db.url=jdbc:h2:mem:x
        db.usr=sa
        pool.size=5
        """).stringPropertyNames());
unknown.removeAll(known);
System.out.println("nieznane: " + unknown); // [db.usr]: bez tego błąd mówiłby tylko „brak db.user”`, ['java.util.Set', 'java.util.TreeSet']) },
    22: { prompt: 'Zbuduj adresy baz kilku firm z jednego wzoru. Sprawdź nazwę firmy przed wstawieniem.', hint: 'replace i wyrażenie regularne.', solution: X(PARSE, `Properties settings = parse("""
        tenants=alfa, beta, zla;nazwa
        url.pattern=jdbc:h2:mem:{firma}
        """);
for (String tenant : settings.getProperty("tenants").split(",")) {
    String name = tenant.strip();
    if (!name.matches("[a-z0-9]+")) System.out.println("odrzucona: " + name); // średnik dopisałby parametr do adresu
    else System.out.println(settings.getProperty("url.pattern").replace("{firma}", name));
}`) },
    23: { prompt: 'Zmień plik w trakcie działania programu i wczytaj go ponownie. Zły plik ma nie zepsuć starych ustawień.', hint: 'Najpierw sprawdź nowe, potem podmień.', solution: X(`static volatile int limit = 5; // volatile: inne wątki zobaczą nową wartość

static void reload(Path file) throws IOException {
    Properties fresh = new Properties();
    try (Reader reader = Files.newBufferedReader(file)) {
        fresh.load(reader);
    }
    try {
        limit = Integer.parseInt(fresh.getProperty("limit"));
    } catch (NumberFormatException e) {
        System.out.println("zły plik, zostaje " + limit);
    }
}

`, `Path file = Files.createTempFile("limit", ".properties");
try {
    for (String content : List.of("limit=20", "limit=dużo")) {
        Files.writeString(file, content);
        reload(file);
        System.out.println("limit " + limit);
    }
} finally {
    Files.delete(file);
}`, FILE) },
    24: { prompt: 'Zakoduj hasło przez Base64 i odkoduj je. Czy to szyfrowanie?', hint: 'Spróbuj odczytać je bez żadnego klucza.', solution: A('', `String stored = Base64.getEncoder().encodeToString("Kot-1234".getBytes(StandardCharsets.UTF_8));
System.out.println("w pliku: " + stored);
System.out.println("każdy odczyta: " + new String(Base64.getDecoder().decode(stored), StandardCharsets.UTF_8));
// Base64 to tylko inny zapis, nie ochrona. Szyfrowanie wymaga klucza, który leży gdzie indziej`, 'Exception', ['java.util.Base64', 'java.nio.charset.StandardCharsets']) },
    25: { prompt: 'Zbierz wszystkie problemy ustawień naraz: braki, zły adres i liczbę poza zakresem.', hint: 'Lista opisów zamiast pierwszego wyjątku.', solution: X(PARSE + `static List<String> problems(Properties settings) {
    List<String> problems = new ArrayList<>();
    for (String key : List.of("db.url", "db.user", "db.password"))
        if (settings.getProperty(key, "").isBlank()) problems.add("brak " + key);
    String url = settings.getProperty("db.url", "");
    if (!url.isBlank() && !url.startsWith("jdbc:")) problems.add("db.url musi zaczynać się od jdbc:");
    String size = settings.getProperty("pool.size", "10");
    if (!size.matches("[1-9][0-9]?")) problems.add("pool.size ma być od 1 do 99, a jest " + size);
    return problems;
}

`, `problems(parse("""
        db.url=postgresql://baza/sklep
        db.user=sklep
        pool.size=0
        """)).forEach(System.out::println); // trzy poprawki za jednym razem`) },
    26: { prompt: 'Szukaj wartości w czterech miejscach po kolei i zapisz, skąd przyszła.', hint: 'Lista źródeł od najważniejszego.', solution: A(`record Source(String name, Map<String, String> values) {
}

static String resolve(List<Source> sources, String key) {
    for (Source source : sources) if (source.values().containsKey(key)) return source.values().get(key) + " (" + source.name() + ")";
    throw new IllegalStateException("Brak ustawienia " + key);
}

`, `List<Source> sources = List.of(
        new Source("parametr -D", Map.of("db.url", "jdbc:h2:mem:reczna")),
        new Source("zmienna środowiskowa", Map.of("db.user", "serwer")),
        new Source("plik", Map.of("db.user", "z-pliku", "pool.size", "20")),
        new Source("domyślna", Map.of("db.url", "jdbc:h2:mem:x", "db.user", "sa", "pool.size", "5")));
for (String key : List.of("db.url", "db.user", "pool.size")) System.out.println(key + " = " + resolve(sources, key));`) },
    27: { prompt: 'Pilnuj, by plik z hasłem nie trafił do Gita: sprawdź wpisy .gitignore dla listy plików.', hint: 'Wzór bez haseł ma być w repozytorium.', solution: A('', `Set<String> ignored = Set.of("db.properties", "db-prod.properties");
Map<String, String> files = new TreeMap<>(Map.of(
        "db.properties", "db.password=Kot-1234",
        "db.properties.example", "db.password=",
        "db-test.properties", "db.password=Pies-9"));
files.forEach((name, content) -> {
    boolean secret = !content.endsWith("=");
    System.out.println(name + ": " + (secret && !ignored.contains(name) ? "UWAGA, hasło trafi do Gita" : "w porządku"));
});
// .gitignore nie działa na pliki, które już są w repozytorium: użyj git rm --cached i zmień hasło`, 'Exception', ['java.util.Set']) },
    28: { prompt: 'Wczytaj ustawienia raz i podaj ten sam obiekt trzem klasom. Policz odczyty.', hint: 'Licznik w metodzie load.', solution: X(PARSE + `static int reads;

record Settings(String shop, int limit) {
}

static Settings load() {
    reads++;
    Properties file = parse("""
            shop.name=Kubki
            shop.limit=5
            """);
    return new Settings(file.getProperty("shop.name"), Integer.parseInt(file.getProperty("shop.limit")));
}

record Header(Settings settings) {
}

record Cart(Settings settings) {
}

record Footer(Settings settings) {
}

`, `Settings settings = load();
var header = new Header(settings);
var cart = new Cart(settings);
var footer = new Footer(settings);
System.out.println(header.settings().shop() + ", limit " + cart.settings().limit() + ", ten sam obiekt: " + (cart.settings() == footer.settings()) + ", odczytów " + reads);`) },
    29: { prompt: 'Zrób przełącznik funkcji z pliku. Odrzuć wartości inne niż true i false.', hint: 'Boolean.parseBoolean("tak") daje false bez ostrzeżenia.', solution: X(PARSE + `static boolean flag(Properties settings, String key) {
    return switch (settings.getProperty(key, "false").strip()) {
        case "true" -> true;
        case "false" -> false;
        default -> throw new IllegalStateException(key + ": wpisz true albo false");
    };
}

`, `System.out.println("parseBoolean: " + Boolean.parseBoolean("tak"));
Properties settings = parse("""
        history.enabled=true
        mail.enabled=tak
        """);
System.out.println(flag(settings, "history.enabled") + " " + flag(settings, "chat.enabled")); // true false
try {
    flag(settings, "mail.enabled");
} catch (IllegalStateException e) {
    System.out.println(e.getMessage());
}`) },
    30: { prompt: 'Złóż start programu: domyślne, plik serwera, parametry, sprawdzenie wszystkiego, bezpieczny wydruk i połączenie.', hint: 'Połącz zadania 4, 15, 19, 25 i 26.', solution: X(PARSE + `record AppSettings(String url, String user, String password, int poolSize) {
    static AppSettings from(Properties settings) {
        List<String> problems = new ArrayList<>();
        for (String key : List.of("db.url", "db.user")) if (settings.getProperty(key, "").isBlank()) problems.add("brak " + key);
        if (settings.getProperty("db.password") == null) problems.add("brak db.password (może być puste, ale musi być podane)");
        int size = 0;
        try {
            size = Integer.parseInt(settings.getProperty("pool.size", "").strip());
        } catch (NumberFormatException e) {
            problems.add("pool.size nie jest liczbą");
        }
        if (!problems.isEmpty()) throw new IllegalStateException("Złe ustawienia: " + String.join("; ", problems));
        return new AppSettings(settings.getProperty("db.url").strip(), settings.getProperty("db.user").strip(), settings.getProperty("db.password"), size);
    }

    @Override
    public String toString() {
        return url + ", " + user + ", hasło " + (password.isEmpty() ? "puste" : "***") + ", pula " + poolSize;
    }
}

static AppSettings load(String serverFile, Map<String, String> parameters) {
    Properties all = parse("""
            db.url=jdbc:h2:mem:lokalna
            db.user=sa
            pool.size=5
            """);
    all.putAll(parse(serverFile));
    all.putAll(parameters);
    return AppSettings.from(all);
}

`, `try {
    load("pool.size=dużo", Map.of());
} catch (IllegalStateException e) {
    System.out.println(e.getMessage());
}
AppSettings settings = load("""
        db.password=
        pool.size=20
        """, Map.of("db.url", "jdbc:h2:mem:z30"));
System.out.println("start: " + settings);
try (Connection connection = DriverManager.getConnection(settings.url(), settings.user(), settings.password())) {
    System.out.println("połączono z " + connection.getCatalog());
}`, [SQLI]) },
  },
  quiz: {
    1: Q('A', 'Po co przenosić adres bazy z kodu do pliku?', ['Żeby zmienić bazę bez ponownego budowania programu', 'Żeby program zajmował mniej pamięci', 'Żeby baza działała szybciej', 'Żeby nie potrzebować sterownika JDBC'], 'Ten sam program działa u Ciebie i na serwerze. Różnią się tylko ustawienia.'),
    2: J('C', 'Klucza nie ma w pliku. Co wypisze:', ['pusty tekst', 'Błąd', 'null', 'db.port'], 'getProperty nie zgłasza braku. null pójdzie dalej i wybuchnie w zupełnie innym miejscu.', PJ('db.user=sa') + `System.out.println(settings.getProperty("db.port"));`),
    3: J('B', 'Co wypisze:', ['null', '5432', 'db.port', 'Błąd'], 'Drugi argument to wartość domyślna, używana tylko przy braku klucza.', PJ('db.user=sa') + `System.out.println(settings.getProperty("db.port", "5432"));`),
    4: J('D', 'Klucz jest, ale wartość pusta. Co wypisze:', ['[5432]', '[null]', 'Błąd', '[]'], 'Puste to nie brak: klucz istnieje i ma tekst o długości 0. Dlatego sprawdzaj isBlank().', PJ('db.port=') + `System.out.println("[" + settings.getProperty("db.port", "5432") + "]");`),
    5: J('A', 'Na końcu linii są dwie spacje. Co wypisze:', ['[sa  ]', '[sa]', '[  sa]', 'Błąd'], 'Spacje przed wartością są pomijane, a po niej zostają. Częsty powód „złego hasła”, którego nie widać w edytorze.', PJ('db.user = sa  ') + `System.out.println("[" + settings.getProperty("db.user") + "]");`),
    6: J('B', 'Ten sam klucz dwa razy. Co wypisze:', ['pierwsza', 'druga', 'pierwsza,druga', 'Błąd'], 'Wygrywa ostatnia linia i nikt o tym nie powie. W długim pliku łatwo dopisać klucz, który już jest.', PJ('baza=pierwsza\\nbaza=druga') + `System.out.println(settings.getProperty("baza"));`),
    7: J('D', 'Co wypisze:', ['5', '5 #', 'Błąd', '5 # sztuk'], 'Znak # zaczyna komentarz tylko na początku linii. Tu należy do wartości, więc parseInt by zawiódł.', PJ('limit=5 # sztuk') + `System.out.println(settings.getProperty("limit"));`),
    8: J('C', 'W pliku: sciezka=C:\\temp. Ile znaków ma wartość?', ['7', '8', '6', 'Błąd'], 'Ukośnik i t zmieniły się w jeden tabulator: C, :, tabulator, e, m, p. Pisz C:/temp albo dwa ukośniki.', PJ('sciezka=C:\\\\temp') + `System.out.println(settings.getProperty("sciezka").length());`),
    9: J('A', 'Dwukropek zamiast znaku =. Co wypisze:', ['sa', 'null', 'Błąd', 'db.user:sa'], 'Properties przyjmuje =, : i samą spację. Najczytelniej trzymać się jednego znaku.', PJ('db.user:sa') + `System.out.println(settings.getProperty("db.user"));`),
    10: J('B', 'Adres ma w sobie znaki = i :. Co wypisze:', ['jdbc', 'jdbc:h2:mem:x;MODE=MySQL', 'MySQL', 'Błąd'], 'Liczy się tylko pierwszy znak rozdzielający. Reszta linii należy do wartości.', PJ('db.url=jdbc:h2:mem:x;MODE=MySQL') + `System.out.println(settings.getProperty("db.url"));`),
    11: J('D', 'Brakuje pool.size. Jaki będzie skutek?', ['Wypisze 0', 'Wypisze null', 'Wypisze 10', 'NumberFormatException'], 'parseInt(null) rzuca wyjątek bez nazwy klucza. Własna metoda number(settings, klucz, …) powie, czego brakuje.', PJ('db.user=sa') + `System.out.println(Integer.parseInt(settings.getProperty("pool.size")));`, [], { ocz: 'BLAD NumberFormatException' }),
    12: J('C', 'Plik serwera nadpisuje domyślny. Co wypisze:', ['lokalna 5', 'lokalna 20', 'serwer 5', 'serwer null'], 'putAll zastępuje tylko klucze z drugiego zbioru. pool.size zostaje z domyślnych.', `Properties settings = new Properties();
settings.putAll(Map.of("baza", "lokalna", "pool.size", "5"));
settings.putAll(Map.of("baza", "serwer"));
System.out.println(settings.getProperty("baza") + " " + settings.getProperty("pool.size"));`),
    13: J('A', 'Wpisano „tak”. Co wypisze:', ['false', 'true', 'tak', 'Błąd'], 'parseBoolean daje true tylko dla „true”, bez względu na wielkość liter. Wszystko inne po cichu znaczy false.', PJ('mail.enabled=tak') + `System.out.println(Boolean.parseBoolean(settings.getProperty("mail.enabled")));`),
    14: J('B', 'Ktoś wypisał cały obiekt. Co zobaczy w logu?', ['{haslo=***}', '{haslo=Kot}', 'Properties@7a81197d', '[haslo]'], 'Properties wypisuje wszystkie klucze i wartości. Zasłoń hasła albo wypisuj tylko wybrane ustawienia.', PJ('haslo=Kot') + `System.out.println(settings);`),
    15: J('D', 'Wielkość liter w kluczu. Co wypisze:', ['sa', 'SA', 'Błąd', 'null'], 'Klucze rozróżniają wielkość liter: DB.user to nie db.user.', PJ('DB.user=sa') + `System.out.println(settings.getProperty("db.user"));`),
    16: Q('C', 'getResourceAsStream("db.properties") nie znalazł pliku. Co odda?', ['Pusty strumień', 'FileNotFoundException', 'null', 'Plik z innego katalogu'], 'Bez sprawdzenia dostaniesz NullPointerException w load(). Rzuć od razu błąd z nazwą pliku.'),
    17: Q('B', 'Projekt Maven: gdzie położyć plik, który ma trafić do programu?', ['src/main/java', 'src/main/resources', 'target', 'Na pulpicie'], 'Maven kopiuje resources do target/classes, a potem do pliku jar. Folder target jest kasowany przy czyszczeniu.'),
    18: Q('A', 'new FileReader("src/main/resources/db.properties") działa w IDE, a z pliku jar nie. Dlaczego?', ['Na serwerze nie ma katalogu src, plik jest w środku jar', 'FileReader nie czyta plików tekstowych z serwera Linux', 'jar zmienia nazwy kluczy', 'Serwer nie zna Javy'], 'Pliki z wnętrza programu czytaj przez getResourceAsStream.'),
    19: Q('D', 'Hasło produkcji w pliku db.properties w środku jar. Czy to bezpieczne?', ['Tak, bo jar jest zaszyfrowany i nie da się go otworzyć', 'Tak, bo to nie jest kod', 'Tak, jeśli plik ma krótką nazwę', 'Nie, jar rozpakuje każdy, kto go ma'], 'To zwykłe archiwum zip. Hasło podaj na serwerze: w pliku poza programem, w zmiennej albo z magazynu sekretów.'),
    20: Q('C', 'Co powinno leżeć w repozytorium?', ['db.properties z hasłem produkcji', 'Nic, bo nawet nazwy kluczy są tajemnicą firmy', 'db.properties.example z kluczami i bez haseł', 'Zrzut ekranu z hasłem'], 'Nowa osoba skopiuje wzór i wpisze własne wartości. Prawdziwy plik jest w .gitignore.'),
    21: Q('B', 'Dodałeś db.properties do .gitignore, ale plik już był w repozytorium. Co się stanie?', ['Zniknie z historii', 'Git nadal będzie śledził jego zmiany', 'Git zaszyfruje plik i ukryje jego starsze wersje', 'Hasło zmieni się samo'], '.gitignore dotyczy tylko nieśledzonych plików. Użyj git rm --cached, a hasło i tak zmień.'),
    22: Q('A', 'Hasło wypchnięto na publiczny GitHub na pięć minut. Co najpierw?', ['Zmienić hasło w bazie', 'Usunąć commit i odetchnąć', 'Poczekać, czy ktoś zauważy', 'Zmienić nazwę pliku'], 'Roboty przeszukują nowe commity w kilka chwil. Czyszczenie historii jest ważne, ale dopiero potem.'),
    23: Q('D', 'Kiedy sprawdzić, że wszystkie ustawienia są podane?', ['Przy pierwszym zamówieniu', 'Raz w miesiącu', 'Gdy klient zgłosi błąd', 'Na starcie programu'], 'Błąd przy wdrożeniu widzi zespół i może wrócić do starej wersji. Błąd w nocy widzi klient.'),
    24: Q('C', 'Brakuje trzech ustawień. Jak najlepiej o tym powiedzieć?', ['Pierwszym wyjątkiem, a reszta wyjdzie po poprawce', 'Komunikatem „błąd ustawień”', 'Jedną listą wszystkich braków', 'Zastąpić je zerami'], 'Inaczej naprawa to trzy wdrożenia: po każdym wychodzi następny brak.'),
    25: Q('B', 'Dla którego ustawienia wartość domyślna w kodzie jest zła?', ['Liczba wierszy na stronie', 'Hasło do bazy', 'Czas czekania w sekundach', 'Nazwa pliku z logiem'], 'Domyślne hasło ktoś zostawi na produkcji i nikt nie zauważy. Lepiej zatrzymać program.'),
    26: Q('A', 'Klucz pool.size=10 a wpisano pool.szie=50. Co się stanie bez sprawdzania nieznanych kluczy?', ['Program użyje domyślnej wartości i nic nie powie', 'Program ruszy z pulą 50', 'Baza zgłosi literówkę', 'Properties samo poprawi nazwę na najbliższą znaną'], 'Porównaj klucze z pliku ze zbiorem znanych i wypisz ostrzeżenie.'),
    27: Q('D', 'Adres jest w pliku, w zmiennej i w parametrze -D. Każdy inny. Co jest najważniejsze?', ['Żeby zawsze wygrywał plik', 'Żeby program wybrał losowo', 'Żeby połączyć się ze wszystkimi', 'Żeby kolejność była ustalona i opisana'], 'Zwykle parametr jest przed zmienną, a zmienna przed plikiem. W logu startu warto napisać, skąd jest wartość.'),
    28: Q('C', 'Jak uruchomić program z innym adresem bez zmiany pliku?', ['Zmienić nazwę komputera', 'Nie da się', 'java -Ddb.url=… -jar app.jar', 'java -jar app.jar --sql'], 'Program musi sam sprawdzić System.getProperty("db.url") przed plikiem. Parametr -D stoi przed -jar.'),
    29: Q('B', 'java -jar app.jar -Ddb.url=…: czemu System.getProperty nic nie widzi?', ['-D działa tylko w Windows i tylko w pliku bat', 'Parametr za nazwą jar trafia do args w main', 'Adres jest za długi', 'Trzeba dwóch myślników'], 'Kolejność ma znaczenie: wszystko po app.jar to argumenty programu, a nie Javy.'),
    30: Q('A', 'Hasło podane jako -Ddb.password=Kot. Jaka jest wada?', ['Widać je na liście procesów serwera', 'Java go nie przyjmie', 'Baza zapisze je w tabeli', 'Program ruszy bez hasła'], 'Polecenie ps pokaże całą komendę innym użytkownikom, zostanie też w historii terminala.'),
    31: Q('D', 'Plik z hasłem na serwerze Linux. Jakie prawa?', ['777, żeby każdy mógł naprawić', '644, bo to tylko tekst', 'Wykonywania, ale nie czytania', '600: czyta i zmienia tylko właściciel'], 'chmod 600 db.properties, a właścicielem jest konto programu.'),
    32: Q('C', 'db.password=S0tL… zakodowane w Base64. Czy hasło jest chronione?', ['Tak, to mocne szyfrowanie', 'Tak, jeśli jest dłuższe niż 8 znaków', 'Nie, każdy odkoduje je bez klucza', 'Nie, bo baza nie zna Base64'], 'Base64 to inny zapis tych samych danych. Ochronę daje szyfrowanie z kluczem trzymanym osobno albo magazyn sekretów.'),
    33: Q('B', 'Hasło w pliku zaszyfrowano, a klucz leży w tym samym katalogu. Co to daje?', ['Pełne bezpieczeństwo, bo plik jest zaszyfrowany', 'Prawie nic: kto ma plik, ma i klucz', 'Szybszy start', 'Możliwość publikacji pliku'], 'Klucz musi pochodzić z innego miejsca, np. ze zmiennej lub z usługi do sekretów.'),
    34: Q('A', 'Po co zamieniać Properties na rekord DbSettings?', ['Reszta programu dostaje nazwane pola z typami', 'Rekord szyfruje hasło i chroni je przed odczytem', 'Rekord sam znajdzie plik', 'Properties nie działa w Javie 21'], 'settings.poolSize() to int sprawdzony na starcie. Tekst "pool.size" występuje wtedy w jednym miejscu.'),
    35: Q('D', 'Rekord z ustawieniami trafia do logu przez toString(). O czym pamiętać?', ['Rekordów nie da się wypisać', 'Log skróci hasło sam, bo rozpoznaje takie pola', 'toString() działa tylko raz', 'Domyślny toString() pokaże hasło, trzeba napisać własny'], 'Tak samo uważaj na zrzuty błędów i narzędzia, które zamieniają obiekty na JSON.'),
    36: Q('C', 'DAO samo wczytuje db.properties przy każdym zapytaniu. Co jest nie tak?', ['Plik się zużyje', 'DAO nie może czytać plików, bo Java na to nie pozwala w rekordach', 'Zbędne odczyty i DAO, którego nie da się łatwo przetestować', 'Zapytania będą zbyt szybkie'], 'Ustawienia czyta start programu, raz. DAO dostaje gotową fabrykę.'),
    37: Q('B', 'Plik wczytano przy starcie, potem go zmieniono. Co zobaczy program?', ['Nowe wartości od razu', 'Stare, aż do ponownego wczytania lub restartu', 'Nowe wartości, ale tylko dla nowych połączeń z bazą', 'Błąd odczytu'], 'Properties to kopia w pamięci. Wczytywanie w trakcie pracy trzeba napisać samemu i sprawdzić nowe wartości przed użyciem.'),
    38: Q('A', 'Wczytujesz ustawienia ponownie, a plik jest zepsuty. Najlepsze zachowanie?', ['Zostawić stare działające i zgłosić błąd', 'Użyć zepsutych', 'Wyczyścić wszystkie ustawienia', 'Zamknąć program bez słowa'], 'Najpierw zbuduj i sprawdź nowy obiekt, a dopiero potem podmień stary.'),
    39: Q('D', 'Pula połączeń utworzona ze starym adresem. Zmieniasz db.url w pamięci. Co z pulą?', ['Przełączy się sama przy następnym zapytaniu do bazy', 'Połączy się z obiema bazami', 'Zapisze adres do pliku', 'Nadal używa starego adresu, trzeba utworzyć nową'], 'Nie każde ustawienie da się zmienić w locie. Przy adresie bazy prostszy jest restart.'),
    40: Q('C', 'Próg darmowej dostawy zmienia co tydzień kierowniczka sklepu. Gdzie go trzymać?', ['Na stałe w kodzie', 'W pliku na serwerze', 'W tabeli, z ekranem do edycji', 'W adresie bazy'], 'Pliki zmieniają programiści i administratorzy. To, czym rządzi sklep, powinno mieć ekran i historię zmian.'),
    41: Q('B', 'Liczba miesięcy w roku = 12. Plik czy stała?', ['Plik, bo wszystko ma być w pliku', 'Stała w kodzie, bo nigdy się nie zmieni', 'Tabela w bazie', 'Zmienna środowiskowa'], 'Zbędne ustawienia zasłaniają ważne. Do pliku idzie to, co różni się między serwerami.'),
    42: Q('A', 'Spring Boot: jak nazywa się główny plik z ustawieniami?', ['application.properties lub application.yml', 'spring.xml w katalogu głównym programu', 'main.java', 'config.exe'], 'Leży w src/main/resources. Wersja z serwera może go nadpisać bez budowania.'),
    43: Q('D', 'Spring Boot: profil prod jest włączony. Który plik dojdzie do application.properties?', ['prod.txt', 'application.prod', 'properties-application', 'application-prod.properties'], 'Wartości z profilu mają pierwszeństwo przed wspólnymi.'),
    44: Q('C', 'W application.properties: spring.datasource.password=${DB_PASSWORD}. Co to znaczy?', ['Hasłem jest tekst ${DB_PASSWORD}', 'Spring wymyśli losowe hasło i zapisze je w bazie danych', 'Wartość przyjdzie z ustawienia lub zmiennej DB_PASSWORD', 'Hasło będzie puste'], 'Plik może leżeć w repozytorium, bo nie ma w nim sekretu. Zwykła klasa Properties nie rozwija takich wpisów.'),
    45: Q('B', '${DB_PASSWORD:kot} w Spring Boot. Co robi część po dwukropku?', ['Szyfruje hasło', 'Podaje wartość domyślną, gdy zmiennej nie ma', 'Ustawia nazwę użytkownika', 'Sprawdza, czy hasło ma najwyżej trzy znaki'], 'Dla hasła to zły pomysł: na serwerze bez zmiennej program ruszy z „kot”.'),
    46: Q('A', 'load(InputStream) i polskie znaki w pliku UTF-8. Co się stanie?', ['Znaki się zepsują, bo ta metoda zakłada ISO-8859-1', 'Będą dobrze, bo Java zna polski', 'Program rzuci wyjątek przy pierwszej polskiej literze', 'Znaki zostaną pominięte'], 'Podaj Reader z UTF-8: new InputStreamReader(input, StandardCharsets.UTF_8).'),
    47: Q('D', 'settings.put("pool.size", 10), a potem getProperty("pool.size"). Co wyjdzie?', ['"10"', '10', 'Wyjątek', 'null'], 'getProperty oddaje tylko teksty, a tu wstawiono liczbę. Używaj setProperty z tekstem.'),
    48: Q('C', 'W pliku store() kolejność linii jest inna niż w starym. Czemu?', ['Plik jest uszkodzony', 'Java sortuje linie według wartości, od najkrótszej do najdłuższej', 'Properties nie obiecuje kolejności, a komentarze gubi', 'To kwestia systemu Windows'], 'Dlatego plików pisanych ręcznie nie nadpisuj przez store(): stracisz komentarze.'),
    49: Q('B', 'timeout=30. Co poprawić w nazwie klucza?', ['Skrócić do t', 'Dopisać jednostkę: timeoutSeconds', 'Zapisać wielkimi literami', 'Dodać wykrzyknik'], '30 sekund czy 30 milisekund? Pomyłka daje program, który czeka tysiąc razy za długo lub za krótko.'),
    50: Q('A', 'pool.size=100000 przeszło sprawdzenie „czy to liczba”. Czego brakuje?', ['Sprawdzenia zakresu', 'Dodatkowego zera', 'Szyfrowania', 'Drugiego pliku'], 'Ustal rozsądne granice, np. od 1 do 100, i podaj je w opisie błędu.'),
    51: Q('D', 'Środowisko „prodd”: program nie znalazł pliku i użył domyślnego localhost. Jak temu zapobiec?', ['Dodać więcej wartości domyślnych w kodzie', 'Wyłączyć log', 'Zmienić localhost na 127.0.0.1', 'Nieznana nazwa ma zatrzymać program'], 'Cichy zamiennik jest groźniejszy od błędu: program działa, ale na złej bazie.'),
    52: Q('C', 'Testy przypadkiem wyczyściły bazę produkcyjną. Która ochrona jest najpewniejsza?', ['Komentarz w pliku', 'Obietnica ostrożności', 'Konto i sieć testów bez dostępu do produkcji', 'Dłuższa nazwa bazy'], 'Zabezpieczenie nie może zależeć od poprawnego wpisu w pliku.'),
    53: Q('B', 'Co wypisać w logu na starcie?', ['Wszystkie ustawienia razem z hasłami, żeby łatwiej szukać', 'Środowisko, adres bazy i użytkownika, bez hasła', 'Nic, żeby nikt nie wiedział', 'Tylko hasło, bo o nie najczęściej pytają'], 'Pierwsze pytanie przy awarii to „z jaką bazą to się łączy?”.'),
    54: Q('A', 'Maska hasła pokazuje tyle gwiazdek, ile znaków. Co jest nie tak?', ['Zdradza długość hasła', 'Gwiazdki psują log', 'Hasło się skróci', 'Nic, tak trzeba'], 'Zawsze wypisuj tyle samo, np. ***. Nie pokazuj też początku hasła.'),
    55: Q('D', 'Adres bazy ma hasło w środku: …/sklep?user=a&password=Kot. Co z logiem?', ['Log jest bezpieczny, bo maskujemy klucz db.password', 'Adres nigdy nie trafia do logu', 'Baza wytnie hasło', 'Trzeba usunąć tę część albo podawać hasło osobno'], 'Maskowanie po nazwie klucza db.url tego nie złapie.'),
    56: Q('C', 'Rekrutacja: „gdzie trzymasz hasło do bazy?”', ['W stałej, bo tak najprościej', 'W pliku README, żeby nowe osoby w zespole szybko je znalazły', 'Poza repozytorium: zmienna, plik na serwerze lub magazyn sekretów', 'W nazwie bazy'], 'Dodaj, że hasło da się wymienić bez zmiany kodu i że nie trafia do logów.'),
    57: Q('B', 'Co to jest magazyn sekretów, np. Vault?', ['Zaszyfrowany plik jar', 'Usługa, która wydaje hasła uprawnionym programom i zapisuje, kto pytał', 'Tabela z hasłami trzymana w tej samej bazie, z której korzysta program', 'Dodatek do przeglądarki'], 'Pozwala też często wymieniać hasła. W małym projekcie wystarczy zmienna lub chroniony plik.'),
    58: Q('A', 'Klucze: dbUrl, DB-USER, database_password. Co poprawić?', ['Ujednolicić: db.url, db.user, db.password', 'Nic, i tak czyta je program', 'Przetłumaczyć na trzy języki', 'Skrócić do a, b, c'], 'Wspólny początek grupuje ustawienia i łatwiej zauważyć brak.'),
    59: Q('D', 'Plik z 180 ustawieniami, połowy nikt nie rozumie. Od czego zacząć?', ['Od dopisania drugiego pliku, w którym będą same opisy', 'Skasować losowe', 'Przenieść wszystko do bazy', 'Znaleźć nieużywane klucze i je usunąć, resztę opisać'], 'Wyszukaj każdy klucz w kodzie. Dobrze pomaga też rekord z ustawieniami: widać, co naprawdę jest czytane.'),
    60: Q('C', 'YAML zamiast .properties. Co jest główną różnicą?', ['YAML jest szybszy dla bazy', 'YAML szyfruje hasła', 'YAML ma zagnieżdżenia przez wcięcia', 'YAML nie zna liczb'], 'Klasa Properties go nie czyta, potrzebna jest biblioteka. Złe wcięcie zmienia znaczenie pliku.'),
    61: Q('B', 'W YAML wpisano: country: NO. W starszych bibliotekach odczytano false. Jak tego uniknąć?', ['Pisać małymi literami', 'Wziąć wartość w cudzysłów: "NO"', 'Dodać spację', 'Usunąć linię'], 'YAML 1.1 traktuje no, off i yes jak wartości logiczne. Cudzysłów mówi: to tekst.'),
    62: Q('A', 'Klasa ustawień w teście: skąd wziąć wartości?', ['Utworzyć rekord wprost w teście', 'Z pliku produkcji', 'Z komputera kolegi', 'Zawsze z Internetu'], 'new DbSettings("jdbc:h2:mem:t", "sa", "", 2). To zysk z oddzielenia obiektu od pliku.'),
    63: Q('D', 'Test czytania pliku: co warto sprawdzić?', ['Tylko to, że metoda się kompiluje i nie zwraca null', 'Kolor edytora', 'Prędkość dysku', 'Brak klucza, pustą wartość, złą liczbę i dobry plik'], 'Podaj tekst przez StringReader, wtedy test nie potrzebuje plików.'),
    64: Q('C', 'Dwa programy czytają ten sam plik, każdy potrzebuje innej puli. Jak zapisać?', ['Dwa razy pool.size', 'pool.size=10,20', 'report.pool.size i shop.pool.size', 'Osobny komputer'], 'Powtórzony klucz oznacza tylko, że wygra ostatni.'),
    65: Q('B', 'W wartości jest lista: admins=anna, olek. Jak ją odczytać?', ['Properties samo zrobi listę', 'split(",") i strip() na każdym elemencie', 'getProperty("admins")[0]', 'Nie da się'], 'Bez strip() drugi element to „ olek” ze spacją na początku.'),
    66: Q('A', 'Pusty tekst: "".split(",").length. O czym pamiętać przy pustej liście w pliku?', ['Wynik to 1 element: pusty tekst', 'Wynik to 0 elementów', 'Wynik to null', 'Poleci wyjątek'], 'Najpierw sprawdź isBlank() i oddaj List.of(). Inaczej administratorem zostanie „”.'),
    67: Q('D', 'Długa wartość w kilku liniach pliku .properties. Jak ją zapisać?', ['Wystarczy Enter i dalsza część tekstu', 'W nawiasach', 'Nie wolno', 'Zakończyć linię ukośnikiem wstecznym'], 'Następna linia zostaje doklejona, a jej początkowe spacje pominięte.'),
    68: Q('C', 'Program na serwerze czyta stary plik mimo zmian. Co sprawdzić najpierw?', ['Wersję przeglądarki i to, czy ma pustą pamięć podręczną', 'Rozmiar ekranu', 'Którą dokładnie ścieżkę czyta i czy był restart', 'Liczbę tabel'], 'Częsty powód: drugi plik o tej samej nazwie. Wypisz pełną ścieżkę w logu startu.'),
    69: Q('B', 'Ścieżka „db.properties” bez katalogu w Files.newBufferedReader. Względem czego?', ['Względem katalogu, w którym leży plik jar programu', 'Względem katalogu, z którego uruchomiono program', 'Względem pulpitu', 'Względem katalogu Javy'], 'Uruchomienie z innego miejsca i plik „znika”. Podawaj pełną ścieżkę albo parametr z nią.'),
    70: Q('A', 'Kontener Dockera i plik z ustawieniami. Jak podać go bez budowania obrazu?', ['Podłączyć plik z serwera do kontenera', 'Wpisać hasło do Dockerfile', 'Wejść do kontenera i edytować co tydzień', 'Zbudować obraz na każdym serwerze'], 'Np. -v /srv/sklep/db.properties:/app/db.properties:ro. Sekret w obrazie zobaczy każdy, kto go pobierze.'),
    71: Q('D', 'Ten sam obraz lub jar ma iść na test i na produkcję. Dlaczego to ważne?', ['Bo jest krócej', 'Bo Docker tego wymaga', 'Bo inaczej nie da się go nazwać', 'Bo na produkcję idzie dokładnie to, co sprawdzono'], 'Osobne budowanie z innymi ustawieniami to już inny program, którego nikt nie testował.'),
    72: Q('C', 'Kto zmienił db.url wczoraj? Jak móc odpowiedzieć na takie pytanie?', ['Zapytać wszystkich', 'Nie da się, bo pliki nie mają historii zmian', 'Trzymać ustawienia bez sekretów w repozytorium', 'Zapisywać na kartce'], 'Historia zmian ustawień jest tak samo cenna jak historia kodu. Sekrety idą osobną drogą.'),
    73: Q('B', 'Zmieniono plik na jednym z czterech serwerów. Jaki objaw?', ['Wszystkie serwery dostaną zmianę', 'Raz działa, raz nie, zależnie od serwera', 'Baza się wyłączy', 'Nic nie widać nigdy'], 'Ustawienia rozsyłaj narzędziem, a nie ręcznie po jednym serwerze.'),
    74: Q('A', 'Jak bezpiecznie dodać nowe wymagane ustawienie?', ['Najpierw wpisać je na serwerach, potem wdrożyć kod', 'Wdrożyć kod i zobaczyć, który serwer się zatrzyma', 'Dodać je tylko u siebie', 'Nie mówić nikomu'], 'Odwrotna kolejność zatrzyma program na starcie. Starej wersji nadmiarowy klucz nie zaszkodzi.'),
    75: Q('D', 'Ustawienie feature.newCart=true. Co daje taki przełącznik?', ['Szybszą bazę', 'Mniej kodu', 'Automatyczne testy nowej funkcji na każdym serwerze', 'Wyłączenie nowej funkcji bez wdrażania starego kodu'], 'Po ustabilizowaniu usuń przełącznik, bo każdy podwaja liczbę dróg do sprawdzenia.'),
    76: Q('C', 'Class.forName(settings.getProperty("db.driver")). Czy to jeszcze potrzebne?', ['Tak, zawsze', 'Tak, bez tego nie ma SQL', 'Zwykle nie, sterownik rozpoznaje adres', 'Nie, bo Java nie używa sterowników'], 'Od JDBC 4 sterowniki zgłaszają się same. Klucz db.driver spotkasz w starszych projektach.'),
    77: Q('B', 'Czy w pliku trzymać całe zapytania SQL?', ['Tak, wszystkie, bo wtedy użytkownik sam poprawi wolne zapytanie', 'Zwykle nie: zapytanie jest częścią kodu i jego testów', 'Tak, bo użytkownik je poprawi', 'Nie, bo plik nie przyjmie słowa SELECT'], 'Ustawienia mówią „gdzie” i „ile”. Zmiana SQL bez testów łatwo psuje program.'),
    78: Q('A', 'int poolSize = Integer.parseInt("10 "). Jaki wynik?', ['NumberFormatException przez spację', '10', '0', '100'], 'Dlatego strip() przed parseInt. Spacja na końcu linii w pliku jest niewidoczna.'),
    79: Q('D', 'Ustawienia są w polach public static klasy Config. Co utrudniają?', ['Odczyt pliku', 'Pisanie SQL', 'Start programu, bo pola statyczne wczytują się ostatnie', 'Testy: jeden zmienia wartość i psuje drugi'], 'Do tego nie widać, która klasa czego potrzebuje. Podawaj rekord w konstruktorze.'),
    80: Q('C', 'Klasa MailSender dostaje cały AppSettings, a potrzebuje jednego adresu. Co lepiej?', ['Dać jej też hasło do bazy', 'Wczytać plik w MailSender', 'Podać sam adres lub mały MailSettings', 'Zrobić pole static'], 'Klasa widzi tylko to, czego używa, a sekret bazy nie krąży po programie.'),
    81: Q('B', 'Adres bazy przyszedł z formularza na stronie. Czy to dobry pomysł?', ['Tak, użytkownik wie lepiej', 'Nie, obcy połączy Twój serwer, z czym zechce', 'Tak, jeśli zaczyna się od jdbc:', 'Tylko dla H2'], 'Parametry adresu JDBC potrafią uruchamiać różne rzeczy. Adres pochodzi wyłącznie z ustawień serwera.'),
    82: Q('A', 'Nazwa firmy wstawiana do wzoru adresu: jdbc:h2:mem:{firma}. Co sprawdzić?', ['Czy ma tylko dozwolone znaki', 'Czy jest ładna', 'Czy ma duże litery', 'Czy firma płaci'], 'Średnik w nazwie dopisałby własny parametr do adresu. Przepuszczaj np. [a-z0-9]+.'),
    83: Q('D', 'Wyjątek: „Brak ustawienia db.user (szukano: -D, zmienna DB_USER, /srv/app.properties)”. Czemu jest dobry?', ['Jest długi', 'Pokazuje hasło', 'Ukrywa przyczynę', 'Mówi, czego brakuje i gdzie to wpisać'], 'Osoba na dyżurze naprawi to bez czytania kodu.'),
    84: Q('C', 'Czy nazwę użytkownika bazy trzeba ukrywać tak jak hasło?', ['Tak, zawsze gwiazdkami', 'Nie, login można spokojnie publikować nawet w Internecie', 'W logu wewnętrznym zwykle nie, na zewnątrz jej nie pokazuj', 'Tak, bo to to samo'], 'Login pomaga w diagnozie „które to konto?”. Klientowi strony nie jest do niczego potrzebny.'),
    85: Q('B', 'Program ruszył z pustym hasłem, bo wpis brzmi db.password=. Kiedy to jest w porządku?', ['Na produkcji, gdy sieć jest prywatna', 'Tylko w lokalnej bazie do nauki lub testów', 'Zawsze', 'Gdy login jest długi'], 'Dla produkcji puste hasło potraktuj jak brak i zatrzymaj start.'),
    86: Q('A', 'Dwie osoby mają różne lokalne bazy. Jak nie kłócić się o jeden plik?', ['Każda ma własny, ignorowany przez Git, plik lokalny', 'Zmieniać wspólny plik na zmianę i uprzedzać się na czacie', 'Używać jednej bazy na dwóch', 'Usunąć ustawienia'], 'Wspólny plik ma wartości domyślne, a lokalny je nadpisuje.'),
    87: Q('D', 'Ustawienia wczytuje blok static { … }. Pliku brak. Jaki błąd zobaczysz przy pierwszym użyciu?', ['FileNotFoundException z nazwą pliku i opisem, co trzeba poprawić', 'Żaden', 'SQLException', 'ExceptionInInitializerError, a potem NoClassDefFoundError'], 'Prawdziwa przyczyna jest głęboko w środku. Zwykła metoda wołana w main daje czytelniejszy błąd.'),
    88: Q('C', 'Które ustawienie jest sekretem?', ['Liczba wierszy na stronie', 'Nazwa strefy czasowej', 'Klucz do bramki płatności', 'Kolor strony'], 'Sekret to coś, co daje dostęp: hasło, token, klucz prywatny.'),
    89: Q('B', 'Kopia zapasowa serwera zawiera db.properties z hasłem. Co z tego wynika?', ['Nic, kopii nikt nie czyta', 'Kopię trzeba chronić tak samo jak serwer', 'Kopia nie zadziała', 'Hasło w kopii się przedawni'], 'Pomyśl o każdym miejscu, do którego trafia plik: kopie, zrzuty, zgłoszenia błędów.'),
    90: Q('A', 'Kolega wkleił cały plik ustawień na czat z prośbą o pomoc. Co radzisz?', ['Zmienić hasła, które tam były', 'Usunąć wiadomość i zapomnieć', 'Nic, czat jest prywatny', 'Zmienić nazwę czatu'], 'Czat ma historię, kopie i wielu uczestników. Na przyszłość wklejaj wersję z zasłoniętymi wartościami.'),
    91: Q('D', 'Ustawienie ma być znane tylko podczas budowania, np. numer wersji. Gdzie je wpisać?', ['W bazie produkcyjnej', 'W haśle', 'Na serwerze, ręcznie', 'Do pliku w programie podczas budowania'], 'Maven potrafi wstawić wersję do pliku w resources. To nie jest różnica między serwerami.'),
    92: Q('C', 'Strefa czasowa serwera jest inna niż biura. Jak uniknąć niespodzianek?', ['Zostawić strefę serwera i liczyć, że nikt nie zauważy', 'Przestawić zegar', 'Zapisać strefę w ustawieniach i używać jej jawnie', 'Zapisywać daty jako tekst'], 'Np. app.zone=Europe/Warsaw i ZoneId.of(…). ZoneId rzuci wyjątek dla literówki, więc sprawdzisz ją na starcie.'),
    93: Q('B', 'Ile razy zwykle czyta się plik z ustawieniami?', ['Przy każdej prośbie klienta', 'Raz, przy starcie', 'Co milisekundę', 'Nigdy'], 'Potem krąży gotowy, niezmienny obiekt.'),
    94: Q('A', 'Niezmienny rekord z ustawieniami i wiele wątków. Czy trzeba blokad?', ['Nie, nikt go nie zmienia', 'Tak, synchronized na każdym odczycie', 'Tak, osobna kopia dla wątku', 'Rekordów nie wolno dzielić'], 'Blokady są potrzebne dopiero, gdy coś się zmienia. Przy podmianie całego obiektu wystarczy volatile.'),
    95: Q('D', 'DB_URL w pliku, a program czyta db.url. Kto je połączy?', ['Klasa Properties sama zamieni wielkie litery', 'System operacyjny', 'Baza', 'Nikt, chyba że Spring Boot albo Twój kod'], 'Spring Boot dopasowuje DB_URL do db.url dla zmiennych środowiskowych. Zwykłe Properties szuka dokładnie takiego klucza.'),
    96: Q('C', 'Po czym poznać, że coś powinno być ustawieniem?', ['Ma więcej niż 10 znaków', 'Jest liczbą', 'Ma inną wartość na innym serwerze', 'Jest w klasie DAO'], 'Drugi dobry sygnał: to sekret, który trzeba umieć wymienić.'),
    97: Q('B', 'Ustawienie w pliku ma literówkę: jdbc:postgersql://… Kiedy najlepiej to wykryć?', ['Po pierwszym zamówieniu', 'Próbnym połączeniem na starcie', 'Nigdy, sterownik to poprawi', 'Przy zamykaniu programu'], 'Sam format sprawdzisz przez startsWith, ale dopiero połączenie potwierdzi adres, login i hasło.'),
    98: Q('A', 'Baza na starcie nie odpowiada, choć ustawienia są dobre. Co zrobić?', ['Spróbować kilka razy z przerwą, a potem zakończyć z opisem', 'Ruszyć mimo to i udawać, że wszystko działa jak zwykle', 'Zmienić hasło', 'Skasować plik'], 'Odróżnij złe ustawienie (nie ponawiaj) od chwilowej awarii (ponów).'),
    99: Q('D', 'Która kolejność startu jest dobra?', ['Połącz, sprawdź, wczytaj', 'Wczytaj, przyjmuj klientów i sprawdzaj ustawienia dopiero przy błędach', 'Sprawdź, wczytaj, wypisz hasło', 'Wczytaj, sprawdź, utwórz obiekt, połącz, dopiero przyjmuj klientów'], 'Każdy krok zatrzymuje program, zanim ktokolwiek zobaczy błąd.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Plik z hasłem najlepiej trzymać w repozytorium', 'Każde DAO czyta plik samo', 'Kod jest wspólny, ustawienia osobne, a sekrety poza repozytorium', 'Brak ustawienia najlepiej zastąpić zgadywaną wartością'], 'I sprawdź je na starcie, zanim program zacznie pracę.'),
  },
  grafiki: [
    { plik: 'q-linie', pytania: [5, 7, 8], svg: ['tabele', { title: 'Co naprawdę przeczyta Properties?',
      alt: 'Spacja na końcu zostaje w wartości, komentarz na końcu linii też, a ukośnik z literą t zmienia się w tabulator.',
      tables: [{ name: 'linia w pliku', cols: ['linia', 'wartość', 'uwaga'], rows: [['db.user = sa␣␣', '[sa␣␣]', 'spacje zostały'], ['limit=5 # sztuk', '[5 # sztuk]', 'to nie komentarz'], ['dir=C:\\temp', '[C:⇥emp]', 'tabulator'], ['dir=C:/temp', '[C:/temp]', 'dobrze']], cell: { '0,1': 'no', '1,1': 'no', '2,1': 'no', '3,1': 'ok' } }], note: 'Znak ␣ to spacja, a ⇥ to tabulator.' }] },
    { plik: 'q-start', pytania: [23, 24, 99], svg: ['przeplyw', { title: 'Dobry start programu',
      alt: 'Program wczytuje ustawienia, sprawdza je, łączy się z bazą i dopiero wtedy przyjmuje klientów. Błąd na dowolnym kroku zatrzymuje start.',
      steps: [{ code: 'wczytaj', lines: ['plik, zmienne,', 'parametry'], tone: 'net' }, { code: 'sprawdź', lines: ['pokaż wszystkie', 'braki naraz'], tone: 'net' }, { code: 'połącz', lines: ['próba z bazą'], tone: 'net' }, { code: 'przyjmuj klientów', lines: ['dopiero teraz'], tone: 'ok' }], note: 'Błąd przy wdrożeniu widzi zespół, a nie klient.' }] },
    { plik: 'q-git', pytania: [19, 20, 21, 22], svg: ['tabele', { title: 'Co wolno wysłać do repozytorium?',
      alt: 'Kod, ustawienia bez sekretów i wzór pliku mogą być w repozytorium. Plik z hasłem i klucze nie. Po wycieku trzeba zmienić hasło.',
      tables: [{ name: 'plik', cols: ['nazwa', 'zawartość', 'w Gicie?'], rows: [['application.properties', '${DB_PASSWORD}', 'tak'], ['db.properties.example', 'klucze bez haseł', 'tak'], ['db.properties', 'prawdziwe hasło', 'nie']], cell: { '0,2': 'ok', '1,2': 'ok', '2,2': 'no' } }], note: 'Hasło, które raz tam trafiło, trzeba zmienić.' }] },
    { plik: 'q-gdzie', pytania: [40, 41, 88, 96], svg: ['tabele', { title: 'Gdzie zapisać tę wartość?',
      alt: 'Liczba miesięcy to stała, adres bazy to ustawienie serwera, hasło to sekret, a próg darmowej dostawy to dane w tabeli.',
      tables: [{ name: 'wartość', cols: ['przykład', 'kto ją zmienia', 'miejsce'], rows: [['12 miesięcy', 'nikt', 'stała w kodzie'], ['adres bazy', 'administrator', 'plik lub zmienna'], ['hasło', 'administrator', 'poza repozytorium'], ['darmowa dostawa od 150 zł', 'sklep', 'tabela i ekran']], cell: { '0,2': 'net', '1,2': 'ok', '2,2': 'host', '3,2': 'ok' } }], note: 'Zapytaj: kto i jak często będzie to zmieniał?' }] },
    { plik: 'q-parametr', pytania: [28, 29], svg: ['tabele', { title: 'Miejsce -D ma znaczenie',
      alt: 'Parametr -D przed -jar trafia do System.getProperty. Wpisany po nazwie pliku jar trafia do tablicy args.',
      tables: [{ name: 'polecenie', cols: ['zapis', 'gdzie trafi'], rows: [['java -Ddb.url=… -jar app.jar', 'System.getProperty("db.url")'], ['java -jar app.jar -Ddb.url=…', 'args[0], getProperty da null']], cell: { '0,1': 'ok', '1,1': 'no' } }], note: 'Wszystko za app.jar należy do programu.' }] },
  ],
};
