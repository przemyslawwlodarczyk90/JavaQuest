// 09/02 Sterownik JDBC: kto rozpoznaje adres, rejestracja przez ServiceLoader, brak sterownika, wlasny sterownik posredni, diagnoza polaczenia
const { A, J, Q } = require('./_09_wspolne.cjs');
const DR = ['java.sql.Driver', 'java.sql.DriverPropertyInfo', 'java.util.Properties', 'java.util.logging.Logger'];
const PROSTY = `// nudna część każdego sterownika; w podklasie zostają acceptsURL i connect
static abstract class SimpleDriver implements Driver {
    @Override
    public DriverPropertyInfo[] getPropertyInfo(String url, Properties info) {
        return new DriverPropertyInfo[0];
    }

    @Override
    public int getMajorVersion() {
        return 1;
    }

    @Override
    public int getMinorVersion() {
        return 0;
    }

    @Override
    public boolean jdbcCompliant() {
        return false;
    }

    @Override
    public Logger getParentLogger() {
        return Logger.getLogger("ćwiczenie");
    }
}

`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Program działał u Ciebie, a na serwerze wita Cię napisem „No suitable driver found”. Nie zmieniła się ani linia kodu. Po tej lekcji od razu powiesz, czego brakuje: biblioteki, czy poprawnego adresu. Zobaczysz też, jak Java sama znajduje właściwy sterownik.' },
    { naglowek: 'Czym jest driver (sterownik)', nowyNaglowek: 'Biblioteka, która zna bazę', tekst: 'Sterownik (ang. driver) to plik jar od twórców bazy. Wie, jak połączyć się z serwerem, jak wysłać mu SQL i jak odczytać odpowiedź. Twój kod widzi tylko interfejsy `Connection` i `Statement`, a sterownik dostarcza klasy, które naprawdę pracują.' },
    { naglowek: 'DriverManager jako recepcjonista w hotelu z wieloma tłumaczami', nowyNaglowek: 'Kto odbierze ten list?', tekst: 'Listonosz staje w biurze z kopertą i pyta po kolei: „to do ciebie?”. Pierwsza osoba, która rozpozna adres, bierze list. Gdy nikt się nie zgłosi, list wraca. Listonoszem jest `DriverManager`, a osobami w biurze są sterowniki.' },
    { naglowek: 'Jak DriverManager wybiera właściwy driver', nowyNaglowek: 'Wybór po początku adresu', tekst: 'Pytanie do każdego sterownika brzmi: czy znasz ten adres?', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'getConnection("jdbc:postgresql://baza/sklep")',
      alt: 'Sterownik H2 odmawia, bo adres nie zaczyna się od jdbc:h2. Sterownik PostgreSQL przyjmuje adres i się łączy. Sterownik MySQL nie jest już pytany.',
      rows: [{ name: 'H2', desc: 'zna adresy jdbc:h2:', tag: 'to nie moje', tone: 'brak' }, { name: 'PostgreSQL', desc: 'zna adresy jdbc:postgresql:', tag: 'biorę', tone: 'ok' }, { name: 'MySQL', desc: 'zna adresy jdbc:mysql:', tag: 'nikt nie pyta', tone: 'brak' }], note: 'Gdy odmówią wszystkie: No suitable driver found, kod 08001.' }] } },
    { naglowek: 'Lista zarejestrowanych driverów', nowyNaglowek: 'Praktyka: kto jest na liście?', tekst: 'Pierwszy krok, gdy sterownik „nie działa”:', kod: `DriverManager.drivers().forEach(driver ->
        System.out.println(driver.getClass().getName() + " " + driver.getMajorVersion() + "." + driver.getMinorVersion()));
// org.h2.Driver 2.3

boolean known = DriverManager.drivers().anyMatch(driver -> {
    try {
        return driver.acceptsURL("jdbc:mysql://localhost/sklep");
    } catch (SQLException e) {
        return false;
    }
});
// false: brakuje biblioteki mysql-connector-j` },
    { naglowek: 'Informacje o driverze przez DatabaseMetaData', nowyNaglowek: 'Praktyka: wersje w logu', tekst: 'Jedna linia przy starcie aplikacji oszczędza później godzinę zgadywania:', kod: `DatabaseMetaData info = connection.getMetaData();
log.info("Baza {} {}, sterownik {} {}",
        info.getDatabaseProductName(), info.getDatabaseProductVersion(),
        info.getDriverName(), info.getDriverVersion());
// Baza PostgreSQL 17.2, sterownik PostgreSQL JDBC Driver 42.7.4` },
    { naglowek: 'Co dzieje się wewnątrz getConnection(url)', nowyNaglowek: 'Skąd DriverManager zna sterowniki?', tekst: 'W pliku jar sterownika leży mały plik tekstowy z nazwą klasy. Java czyta go sama:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Automatyczna rejestracja (od Javy 6)',
      alt: 'Jar sterownika zawiera plik z nazwą klasy, ServiceLoader go czyta i ładuje klasę, a ta zapisuje się w DriverManagerze.',
      steps: [{ code: 'h2.jar', lines: ['META-INF/', 'services'], tone: 'net' }, { code: 'ServiceLoader', lines: ['czyta nazwę', 'klasy'], tone: 'vio' }, { code: 'org.h2.Driver', lines: ['ładuje się', 'do pamięci'], tone: 'host' }, { code: 'lista', lines: ['registerDriver', '(…)'], tone: 'ok' }], note: 'Dlatego Class.forName("org.h2.Driver") nie jest już potrzebne.' }] } },
    { naglowek: 'Automatyczne ładowanie (SPI) i bezpieczeństwo wątkowe', nowyNaglowek: 'Praktyka: adres i ustawienia', tekst: 'Opcje sterownika podasz w adresie albo osobno, w `Properties`:', kod: `Properties settings = new Properties();
settings.setProperty("user", System.getenv("DB_USER"));
settings.setProperty("password", System.getenv("DB_PASSWORD"));
settings.setProperty("connectTimeout", "5");       // PostgreSQL: najwyżej 5 sekund na połączenie

DriverManager.getConnection("jdbc:postgresql://baza.firma.pl:5432/sklep", settings);

jdbc:postgresql://baza:5432/sklep?ssl=true          // opcje po ? i &
jdbc:mysql://baza:3306/sklep?useSSL=true
jdbc:h2:mem:sklep;LOCK_TIMEOUT=3000                 // H2: opcje po średniku` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Pierwsze uruchomienie projektu na nowym komputerze.\n- Zmiana bazy z H2 na PostgreSQL.\n- Podbicie wersji serwera, z którą stary sterownik sobie nie radzi.\n- Narzędzia, które podglądają zapytania, np. P6Spy albo Testcontainers.' },
    { naglowek: 'Pułapka: brak drivera na classpath ujawnia się dopiero w runtime', nowyNaglowek: 'Pułapki', tekst: '- Brak sterownika nie przeszkadza w kompilacji. Wychodzi dopiero przy łączeniu.\n- Literówka w początku adresu daje ten sam błąd co brak biblioteki.\n- `scope test` przy sterowniku: testy działają, aplikacja nie.\n- Dwie wersje sterownika naraz dają dziwne błędy.\n- „Connection refused” oznacza, że sterownik jest. Winny jest serwer, port albo sieć.' },
    { naglowek: 'Połączenie z bazą, dla której brak drivera', nowyNaglowek: 'Źle: zgadywanie po komunikacie', tekst: 'Trzy różne kłopoty i trzy różne naprawy, a kod mówi tylko „nie działa”:', kod: `try {
    connection = DriverManager.getConnection(url, user, password);
} catch (SQLException e) {
    System.out.println("Baza nie działa");   // a może brak sterownika albo złe hasło?
}` },
    { naglowek: 'Poprawka: dodanie drivera jako zależności', nowyNaglowek: 'Dobrze: zależność i kod błędu', tekst: 'Dodaj bibliotekę i odróżniaj przyczyny po `getSQLState()`:', kod: `<dependency>
    <groupId>org.postgresql</groupId>
    <artifactId>postgresql</artifactId>       <!-- wersję zwykle podaje Spring Boot -->
    <scope>runtime</scope>
</dependency>

String reason = switch (e.getSQLState()) {
    case "08001" -> "zły adres, brak sterownika albo serwer nie odpowiada";
    case "28P01", "28000" -> "zły login lub hasło";
    case "3D000" -> "nie ma takiej bazy";           // PostgreSQL
    default -> "inny błąd " + e.getSQLState();
};` },
    { naglowek: 'Katalog: kluczowe metody Driver i DriverManager', nowyNaglowek: 'Ściąga', tekst: 'Najczęściej wystarczy pierwsza linia, reszta służy do szukania przyczyn:', kod: `DriverManager.getConnection(url, user, password)
DriverManager.drivers()                  // strumień sterowników (od Javy 9)
DriverManager.getDriver(url)             // który pasuje? wyjątek, gdy żaden
DriverManager.setLoginTimeout(5)         // sekundy, o ile sterownik to obsługuje
DriverManager.setLogWriter(writer)       // co się dzieje w środku

driver.acceptsURL(url)                   // czy to mój adres?
driver.getMajorVersion()                 // numer wersji

--  baza          artefakt                              początek adresu
--  H2            com.h2database:h2                     jdbc:h2:
--  PostgreSQL    org.postgresql:postgresql             jdbc:postgresql:
--  MySQL         com.mysql:mysql-connector-j           jdbc:mysql:
--  MariaDB       org.mariadb.jdbc:mariadb-java-client  jdbc:mariadb:` },
    { naglowek: 'Kiedy ingerować ręcznie w rejestr driverów', tekst: '- Prawie nigdy: dodanie zależności wystarczy.\n- Stary serwer aplikacji z własnym ładowaniem klas: czasem `Class.forName`.\n- Podglądanie zapytań: gotowe narzędzie, które udaje sterownik.\n- Zatrzymanie aplikacji na serwerze Tomcat: wyrejestrowanie, które zwykle robi pula.' },
    { naglowek: 'Podsumowanie', tekst: 'Sterownik to biblioteka dla jednej bazy. `DriverManager` pyta sterowniki po kolei i oddaje adres pierwszemu, który go rozpozna. Brak sterownika i literówka w adresie dają ten sam błąd 08001, więc sprawdź obie rzeczy. Reszta błędów mówi już o serwerze, haśle albo sieci.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Wypisz sterowniki, które Java znalazła sama, z numerem wersji.', hint: 'DriverManager.drivers() zwraca strumień.', solution: A('', `DriverManager.drivers()
        .map(driver -> driver.getClass().getName() + " " + driver.getMajorVersion() + "." + driver.getMinorVersion())
        .forEach(System.out::println); // org.h2.Driver 2.3`) },
    2: { prompt: 'Sprawdź pięć adresów i napisz przy każdym, który sterownik go rozpoznaje.', hint: 'acceptsURL() albo getDriver(url), który rzuca wyjątek.', solution: A(`static String owner(String url) {
    try {
        return DriverManager.getDriver(url).getClass().getSimpleName() + " z " + DriverManager.getDriver(url).getClass().getPackageName();
    } catch (SQLException e) {
        return "nikt, kod " + e.getSQLState();
    }
}

`, `for (String url : List.of("jdbc:h2:mem:sklep", "jdbc:h2:./dane/sklep", "jdbc:postgresql://localhost/sklep", "jdbc:H2:mem:sklep", "h2:mem:sklep")) {
    System.out.println(url + " -> " + owner(url)); // tylko dwa pierwsze: Driver z org.h2
}`) },
    3: { prompt: 'Napisz linię do logu startowego: baza, jej wersja, sterownik, jego wersja i wersja JDBC.', hint: 'connection.getMetaData().', solution: A('', `try (Connection connection = DriverManager.getConnection("jdbc:h2:mem:")) {
    DatabaseMetaData info = connection.getMetaData();
    System.out.println("Baza " + info.getDatabaseProductName() + " " + info.getDatabaseProductVersion().split(" ")[0]
            + ", sterownik " + info.getDriverName() + " " + info.getDriverVersion().split(" ")[0]
            + ", JDBC " + info.getJDBCMajorVersion() + "." + info.getJDBCMinorVersion());
}`) },
    4: { prompt: 'Połącz się z MySQL bez jego sterownika. Zamień błąd na podpowiedź, co dodać do projektu.', hint: 'Słownik: początek adresu → artefakt Maven.', solution: A('', `Map<String, String> artifacts = Map.of("jdbc:mysql:", "com.mysql:mysql-connector-j", "jdbc:postgresql:", "org.postgresql:postgresql", "jdbc:mariadb:", "org.mariadb.jdbc:mariadb-java-client");
for (String url : List.of("jdbc:mysql://localhost/sklep", "jdbc:postgresql://localhost/sklep", "jdbc:kaktus:sklep")) {
    try (Connection connection = DriverManager.getConnection(url)) {
        System.out.println("połączono");
    } catch (SQLException e) {
        String advice = artifacts.entrySet().stream().filter(entry -> url.startsWith(entry.getKey())).map(entry -> "dodaj zależność " + entry.getValue())
                .findFirst().orElse("sprawdź początek adresu");
        System.out.println(e.getSQLState() + " " + url + ": " + advice);
    }
}`) },
    5: { prompt: 'Napisz metodę, która wyłapie typowe pomyłki w adresie, zanim zapytasz DriverManager.', hint: 'Spacje, brak jdbc:, wielkie litery, pusty tekst.', solution: A(`static String check(String url) {
    if (url == null || url.isBlank()) return "adres jest pusty, sprawdź zmienną środowiskową";
    if (!url.equals(url.strip())) return "usuń spacje z początku lub końca";
    if (!url.startsWith("jdbc:")) return url.toLowerCase().startsWith("jdbc:") ? "napisz jdbc: małymi literami" : "adres musi zaczynać się od jdbc:";
    if (url.contains("\${")) return "zmienna w adresie nie została podstawiona";
    return DriverManager.drivers().anyMatch(driver -> accepts(driver, url)) ? "adres rozpoznany" : "żaden sterownik go nie zna";
}

static boolean accepts(Driver driver, String url) {
    try {
        return driver.acceptsURL(url);
    } catch (SQLException e) {
        return false;
    }
}

`, `for (String url : Arrays.asList(null, " jdbc:h2:mem:", "JDBC:h2:mem:", "postgresql://baza/sklep", "jdbc:h2:mem:\${NAZWA}", "jdbc:mysql://baza/sklep", "jdbc:h2:mem:sklep")) {
    System.out.println("[" + url + "] " + check(url));
}`, 'Exception', DR) },
    6: { prompt: 'Sprawdź, co naprawdę robi stare Class.forName ze sterownikiem i co się dzieje, gdy klasy brakuje.', hint: 'Policz sterowniki przed i po.', solution: A('', `System.out.println("przed: " + DriverManager.drivers().count()); // 1, już zarejestrowany
Class.forName("org.h2.Driver");
System.out.println("po: " + DriverManager.drivers().count());    // nadal 1, klasa ładuje się raz
try {
    Class.forName("com.mysql.cj.jdbc.Driver");
} catch (ClassNotFoundException e) {
    System.out.println("brak klasy " + e.getMessage() + ": nie ma biblioteki");
}`) },
    7: { prompt: 'Odróżnij trzy kłopoty: brak sterownika, milczący serwer i złe hasło.', hint: 'H2 zna też adres jdbc:h2:tcp://. Port 1 zwykle jest zamknięty.', solution: A('', `try (Connection owner = DriverManager.getConnection("jdbc:h2:mem:sejf", "szef", "tajne")) {
    for (String[] data : new String[][]{{"jdbc:oracle:thin:@baza:1521/sklep", "szef", "x"}, {"jdbc:h2:tcp://localhost:1/sklep", "szef", "x"}, {"jdbc:h2:mem:sejf", "szef", "x"}}) {
        try (Connection connection = DriverManager.getConnection(data[0], data[1], data[2])) {
            System.out.println("połączono");
        } catch (SQLException e) {
            String reason = switch (e.getSQLState()) {
                case "08001" -> "nikt nie zna adresu: brak sterownika lub literówka";
                case "90067" -> "sterownik jest, ale serwer nie odpowiada";
                case "28000" -> "serwer odpowiedział: zły login lub hasło";
                default -> "inny błąd " + e.getSQLState();
            };
            System.out.println(data[0] + ": " + reason);
        }
    }
}`) },
    8: { prompt: 'Rozłóż adres PostgreSQL na serwer, port, nazwę bazy i opcje.', hint: 'Po usunięciu „jdbc:” zostaje zwykły adres URI.', solution: A(`record Address(String host, int port, String database, Map<String, String> options) { }

static Address parse(String url) {
    URI uri = URI.create(url.substring("jdbc:".length()));
    Map<String, String> options = new TreeMap<>();
    if (uri.getQuery() != null) for (String pair : uri.getQuery().split("&")) {
        String[] parts = pair.split("=", 2);
        options.put(parts[0], parts.length == 2 ? parts[1] : "");
    }
    return new Address(uri.getHost(), uri.getPort() == -1 ? 5432 : uri.getPort(), uri.getPath().substring(1), options);
}

`, `System.out.println(parse("jdbc:postgresql://baza.firma.pl:6543/sklep?ssl=true&connectTimeout=5"));
System.out.println(parse("jdbc:postgresql://localhost/test")); // domyślny port 5432`, 'Exception', ['java.net.URI']) },
    9: { prompt: 'Znajdź sterowniki tak, jak robi to Java: przez ServiceLoader. Porównaj z listą DriverManagera.', hint: 'ServiceLoader.load(Driver.class).', solution: A('', `Set<String> found = new TreeSet<>();
for (Driver driver : ServiceLoader.load(Driver.class)) found.add(driver.getClass().getName());
Set<String> registered = new TreeSet<>();
DriverManager.drivers().forEach(driver -> registered.add(driver.getClass().getName()));
System.out.println("znalezione: " + found);
System.out.println("te same na liście: " + registered.containsAll(found)); // true`, 'Exception', ['java.sql.Driver', 'java.util.ServiceLoader']) },
    10: { prompt: 'Odczytaj z plików jar tekst, z którego Java bierze nazwę klasy sterownika. Wypisz też, z którego jara pochodzi.', hint: 'Zasób META-INF/services/java.sql.Driver.', solution: A('', `var files = Thread.currentThread().getContextClassLoader().getResources("META-INF/services/java.sql.Driver");
while (files.hasMoreElements()) {
    var file = files.nextElement();
    String jar = file.getPath().replaceAll(".*/([^/]+\\\\.jar)!.*", "$1");
    try (var input = file.openStream()) {
        System.out.println(jar + " -> " + new String(input.readAllBytes(), StandardCharsets.UTF_8).strip());
    }
}
// Dwa wpisy tego samego sterownika oznaczałyby dwie wersje biblioteki w projekcie.`) },
    11: { prompt: 'Podaj login i ustawienia przez Properties zamiast w adresie. Sprawdź, co robi H2 z literówką w opcji: w Properties i w adresie.', hint: 'Klucze user i password zna każdy sterownik.', solution: A('', `Properties settings = new Properties();
settings.setProperty("user", "ala");
settings.setProperty("password", "sekret");
settings.setProperty("LOCK_TIMEOUT", "700");
try (Connection connection = DriverManager.getConnection("jdbc:h2:mem:", settings);
     Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT CURRENT_USER, LOCK_TIMEOUT()")) {
    rows.next();
    System.out.println(rows.getString(1) + ", czeka na blokadę " + rows.getInt(2) + " ms"); // ALA, 700
}
settings.setProperty("LOK_TIMEOUT", "1"); // literówka
for (String url : List.of("jdbc:h2:mem:", "jdbc:h2:mem:;LOK_TIMEOUT=1")) {
    try (Connection connection = DriverManager.getConnection(url, settings)) {
        System.out.println(url + ": literówka z Properties przyjęta po cichu");
    } catch (SQLException e) {
        System.out.println(url + ": nieznana opcja w adresie, kod " + e.getSQLState()); // 90113
    }
}`, 'Exception', DR.slice(2, 3)) },
    12: { prompt: 'Napisz mini sterownik, który łączy adres „jdbc:nauka:…” z bazą H2 w pamięci. Dla cudzych adresów ma zwracać null.', hint: 'Zarejestruj go przez DriverManager.registerDriver.', solution: A(PROSTY + `static class LearningDriver extends SimpleDriver {
    @Override
    public boolean acceptsURL(String url) {
        return url.startsWith("jdbc:nauka:");
    }

    @Override
    public Connection connect(String url, Properties info) throws SQLException {
        if (!acceptsURL(url)) return null; // „to nie do mnie”, nie wyjątek
        return DriverManager.getConnection("jdbc:h2:mem:" + url.substring("jdbc:nauka:".length()), info);
    }
}

`, `DriverManager.registerDriver(new LearningDriver());
try (Connection connection = DriverManager.getConnection("jdbc:nauka:proba")) {
    System.out.println("połączono z " + connection.getMetaData().getURL()); // jdbc:h2:mem:proba
}
try (Connection connection = DriverManager.getConnection("jdbc:h2:mem:")) {
    System.out.println("H2 działa jak dawniej: " + connection.isValid(1));
}`, 'Exception', DR) },
    13: { prompt: 'Zarejestruj dwa sterowniki, które przyjmują ten sam adres. Sprawdź, który wygra, i zamień kolejność.', hint: 'Pytanie idzie po kolei rejestracji. deregisterDriver usuwa z listy.', solution: A(PROSTY + `static class NamedDriver extends SimpleDriver {
    private final String name;

    NamedDriver(String name) {
        this.name = name;
    }

    @Override
    public boolean acceptsURL(String url) {
        return url.equals("jdbc:test:");
    }

    @Override
    public Connection connect(String url, Properties info) throws SQLException {
        if (!acceptsURL(url)) return null;
        System.out.println("łączy: " + name);
        return DriverManager.getConnection("jdbc:h2:mem:");
    }
}

`, `Driver first = new NamedDriver("pierwszy"), second = new NamedDriver("drugi");
DriverManager.registerDriver(first);
DriverManager.registerDriver(second);
DriverManager.getConnection("jdbc:test:").close(); // pierwszy
DriverManager.deregisterDriver(first);
DriverManager.registerDriver(first);               // teraz jest na końcu
DriverManager.getConnection("jdbc:test:").close(); // drugi`, 'Exception', DR) },
    14: { prompt: 'Zrób sterownik pośredni „jdbc:log:…”, który mierzy czas łączenia i oddaje połączenie prawdziwego sterownika.', hint: 'Wytnij „log:” z adresu i zapytaj DriverManager jeszcze raz.', solution: A(PROSTY + `static class LoggingDriver extends SimpleDriver {
    @Override
    public boolean acceptsURL(String url) {
        return url.startsWith("jdbc:log:");
    }

    @Override
    public Connection connect(String url, Properties info) throws SQLException {
        if (!acceptsURL(url)) return null;
        String real = "jdbc:" + url.substring("jdbc:log:".length());
        long start = System.nanoTime();
        try {
            return DriverManager.getConnection(real, info);
        } finally {
            System.out.println("łączenie z " + real + " trwało mniej niż sekundę: " + (System.nanoTime() - start < 1_000_000_000));
        }
    }
}

`, `DriverManager.registerDriver(new LoggingDriver());
try (Connection connection = DriverManager.getConnection("jdbc:log:h2:mem:sklep")) {
    System.out.println("baza: " + connection.getMetaData().getDatabaseProductName()); // H2
}
// Na tym samym pomyśle działa P6Spy (jdbc:p6spy:…) i Testcontainers (jdbc:tc:…).`, 'Exception', DR) },
    15: { prompt: 'Sprawdź, co zrobi DriverManager, gdy pierwszy pasujący sterownik rzuci wyjątek, a drugi potrafi się połączyć.', hint: 'Pamięta pierwszy błąd i próbuje dalej.', solution: A(PROSTY + `static class FailingDriver extends SimpleDriver {
    @Override
    public boolean acceptsURL(String url) {
        return url.startsWith("jdbc:h2:") || url.startsWith("jdbc:zepsuty:");
    }

    @Override
    public Connection connect(String url, Properties info) throws SQLException {
        if (!acceptsURL(url)) return null;
        System.out.println("  zepsuty sterownik próbuje i pada");
        throw new SQLException("awaria", "08006");
    }
}

`, `Driver h2 = DriverManager.getDriver("jdbc:h2:mem:");
DriverManager.registerDriver(new FailingDriver());
DriverManager.deregisterDriver(h2);
DriverManager.registerDriver(h2); // H2 na końcu listy
try (Connection connection = DriverManager.getConnection("jdbc:h2:mem:")) {
    System.out.println("mimo to połączono: " + connection.isValid(1));
}
try {
    DriverManager.getConnection("jdbc:zepsuty:x");
} catch (SQLException e) {
    System.out.println("nikt więcej nie zna adresu, zostaje pierwszy błąd: " + e.getSQLState()); // 08006
}`, 'Exception', DR) },
    16: { prompt: 'Wyrejestruj sterownik H2, spróbuj się połączyć, a potem przywróć go.', hint: 'Przywracaj w finally, inaczej zepsujesz resztę programu.', solution: A('', `Driver h2 = DriverManager.getDriver("jdbc:h2:mem:");
DriverManager.deregisterDriver(h2);
try {
    DriverManager.getConnection("jdbc:h2:mem:");
} catch (SQLException e) {
    System.out.println("bez sterownika: " + e.getSQLState()); // 08001, choć biblioteka jest w projekcie
} finally {
    DriverManager.registerDriver(h2);
}
try (Connection connection = DriverManager.getConnection("jdbc:h2:mem:")) {
    System.out.println("po przywróceniu: " + connection.isValid(1));
}`, 'Exception', DR.slice(0, 1)) },
    17: { prompt: 'Włącz dziennik DriverManagera i zobacz, co dzieje się przy adresie znanym i nieznanym.', hint: 'setLogWriter(new PrintWriter(…)). Na koniec ustaw null.', solution: A('', `for (String url : List.of("jdbc:h2:mem:", "jdbc:kaktus:x")) {
    StringWriter text = new StringWriter();
    DriverManager.setLogWriter(new PrintWriter(text, true));
    try (Connection connection = DriverManager.getConnection(url)) {
        System.out.println(url + ": połączono");
    } catch (SQLException e) {
        System.out.println(url + ": " + e.getSQLState());
    } finally {
        DriverManager.setLogWriter(null);
    }
    text.toString().lines().filter(line -> !line.strip().startsWith("at ") && (line.contains("getConnection") || line.contains("trying"))).map(line -> "  " + line.strip()).forEach(System.out::println);
}`, 'Exception', ['java.io.PrintWriter']) },
    18: { prompt: 'Baza wstaje wolniej niż aplikacja. Ponawiaj łączenie z rosnącą przerwą, ale nie bez końca.', hint: 'Sterownik na niby pada dwa razy, a potem łączy z H2.', solution: A(PROSTY + `static class SlowStartDriver extends SimpleDriver {
    private int attempts;

    @Override
    public boolean acceptsURL(String url) {
        return url.equals("jdbc:wolny:");
    }

    @Override
    public Connection connect(String url, Properties info) throws SQLException {
        if (!acceptsURL(url)) return null;
        if (++attempts < 3) throw new SQLException("jeszcze wstaję", "08006");
        return DriverManager.getConnection("jdbc:h2:mem:");
    }
}

static Connection connectPatiently(String url, int limit) throws SQLException, InterruptedException {
    for (int attempt = 1; ; attempt++) {
        try {
            return DriverManager.getConnection(url);
        } catch (SQLException e) {
            boolean temporary = e.getSQLState() != null && e.getSQLState().startsWith("08") && !"08001".equals(e.getSQLState());
            System.out.println("próba " + attempt + ": " + e.getSQLState());
            if (!temporary || attempt == limit) throw e;
            Thread.sleep(50L << attempt); // 100, 200, 400 ms
        }
    }
}

`, `DriverManager.registerDriver(new SlowStartDriver());
try (Connection connection = connectPatiently("jdbc:wolny:", 5)) {
    System.out.println("połączono: " + connection.isValid(1));
}
try {
    connectPatiently("jdbc:kaktus:", 5);
} catch (SQLException e) {
    System.out.println("nieznany adres, bez ponawiania");
}`, 'Exception', DR) },
    19: { prompt: 'Ogranicz czas łączenia do pół sekundy, nawet gdy sterownik nie zna żadnego limitu.', hint: 'Łącz w osobnym wątku i użyj orTimeout. Spóźnione połączenie też trzeba zamknąć.', solution: A(PROSTY + `static class SleepyDriver extends SimpleDriver {
    @Override
    public boolean acceptsURL(String url) {
        return url.startsWith("jdbc:spioch:");
    }

    @Override
    public Connection connect(String url, Properties info) throws SQLException {
        if (!acceptsURL(url)) return null;
        try {
            Thread.sleep(Long.parseLong(url.substring("jdbc:spioch:".length())));
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        return DriverManager.getConnection("jdbc:h2:mem:");
    }
}

static Connection connect(String url, long limitMs) throws Exception {
    CompletableFuture<Connection> future = CompletableFuture.supplyAsync(() -> {
        try {
            return DriverManager.getConnection(url);
        } catch (SQLException e) {
            throw new IllegalStateException(e);
        }
    });
    try {
        return future.get(limitMs, TimeUnit.MILLISECONDS);
    } catch (TimeoutException e) {
        future.thenAccept(late -> {
            try {
                late.close(); // nikt już na nie nie czeka
            } catch (SQLException ignored) {
                // i tak je porzucamy
            }
        });
        throw e;
    }
}

`, `DriverManager.registerDriver(new SleepyDriver());
for (int delay : new int[]{50, 1500}) {
    try (Connection connection = connect("jdbc:spioch:" + delay, 500)) {
        System.out.println("opóźnienie " + delay + " ms: połączono");
    } catch (TimeoutException e) {
        System.out.println("opóźnienie " + delay + " ms: rezygnuję po pół sekundy");
    }
}
// Zwykle wystarczy opcja sterownika, np. connectTimeout, albo limit w puli połączeń.`, 'Exception', [...DR, 'java.util.concurrent.TimeoutException']) },
    20: { prompt: 'Zbuduj adresy JDBC dla czterech baz z tych samych danych: serwer, port, nazwa.', hint: 'enum z początkiem adresu i domyślnym portem.', solution: A(`enum Database {
    POSTGRESQL("jdbc:postgresql://", 5432), MYSQL("jdbc:mysql://", 3306), MARIADB("jdbc:mariadb://", 3306), H2_SERWER("jdbc:h2:tcp://", 9092);

    private final String prefix;
    private final int defaultPort;

    Database(String prefix, int defaultPort) {
        this.prefix = prefix;
        this.defaultPort = defaultPort;
    }

    String url(String host, Integer port, String name) {
        if (host.isBlank() || !name.matches("[\\\\w-]+")) throw new IllegalArgumentException("Zły serwer lub nazwa bazy: " + name);
        return prefix + host + ":" + (port == null ? defaultPort : port) + "/" + name;
    }
}

`, `for (Database database : Database.values()) System.out.println(database.url("baza.firma.pl", null, "sklep"));
System.out.println(Database.MYSQL.url("localhost", 3307, "test"));
try {
    Database.MYSQL.url("localhost", null, "sklep?allowLoadLocalInfile=true"); // ktoś dokleja opcję
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
}`) },
    21: { prompt: 'Ukryj hasła w adresach, zanim trafią do logu.', hint: 'Hasło bywa po password=, po PASSWORD= i przed znakiem @.', solution: A(`static String safe(String url) {
    return url.replaceAll("(?i)(password|pwd)=[^&;]*", "$1=***").replaceAll("//([^:/@]+):[^@/]+@", "//$1:***@");
}

`, `for (String url : List.of("jdbc:postgresql://baza/sklep?user=ala&password=tajne&ssl=true", "jdbc:h2:mem:x;USER=SA;PASSWORD=tajne", "jdbc:mysql://ala:tajne@baza:3306/sklep", "jdbc:h2:mem:")) {
    System.out.println(safe(url));
}
// Lepiej w ogóle nie trzymać hasła w adresie. Podawaj je osobno.`) },
    22: { prompt: 'Sprawdź przy starcie, czy sterownik jest w wymaganej wersji. Za stary ma zatrzymać aplikację czytelnym komunikatem.', hint: 'Porównaj najpierw pierwszy numer, potem drugi.', solution: A(`static void requireDriver(String url, int major, int minor) throws SQLException {
    Driver driver = DriverManager.getDriver(url);
    boolean enough = driver.getMajorVersion() > major || driver.getMajorVersion() == major && driver.getMinorVersion() >= minor;
    String has = driver.getMajorVersion() + "." + driver.getMinorVersion();
    if (!enough) throw new IllegalStateException("Sterownik " + has + " jest za stary, potrzebny co najmniej " + major + "." + minor);
    System.out.println("sterownik " + has + " wystarczy (minimum " + major + "." + minor + ")");
}

`, `for (int[] wanted : new int[][]{{2, 1}, {1, 9}, {99, 0}}) {
    try {
        requireDriver("jdbc:h2:mem:", wanted[0], wanted[1]);
    } catch (IllegalStateException e) {
        System.out.println(e.getMessage());
    }
}`, 'Exception', DR.slice(0, 1)) },
    23: { prompt: 'Połącz się z pierwszym działającym adresem z listy: serwer główny, zapasowy, baza lokalna.', hint: 'Zbieraj błędy przez addSuppressed, żeby nic nie zginęło.', solution: A(`static Connection firstWorking(List<String> urls) throws SQLException {
    SQLException problem = new SQLException("Żaden adres nie działa", "08001");
    for (String url : urls) {
        try {
            Connection connection = DriverManager.getConnection(url);
            System.out.println("wybrany: " + url);
            return connection;
        } catch (SQLException e) {
            problem.addSuppressed(e);
        }
    }
    throw problem;
}

`, `firstWorking(List.of("jdbc:h2:tcp://localhost:1/glowna", "jdbc:postgresql://zapas/sklep", "jdbc:h2:mem:lokalna")).close();
try {
    firstWorking(List.of("jdbc:kaktus:a", "jdbc:h2:tcp://localhost:1/x"));
} catch (SQLException e) {
    System.out.println(e.getMessage() + ", powodów: " + e.getSuppressed().length); // 2
    for (Throwable cause : e.getSuppressed()) System.out.println("  " + ((SQLException) cause).getSQLState());
}`) },
    24: { prompt: 'Połącz się ze sterownikiem bez DriverManagera: zapytaj go wprost. Co zwróci dla cudzego adresu?', hint: 'driver.connect(url, new Properties()).', solution: A('', `Driver driver = DriverManager.getDriver("jdbc:h2:mem:");
try (Connection connection = driver.connect("jdbc:h2:mem:", new Properties())) {
    System.out.println("wprost: " + connection.isValid(1));
}
System.out.println("cudzy adres: " + driver.connect("jdbc:postgresql://baza/sklep", new Properties())); // null
try {
    DriverManager.getConnection("jdbc:postgresql://baza/sklep"); // zamienia same null na wyjątek
} catch (SQLException e) {
    System.out.println("DriverManager: " + e.getSQLState());
}`, 'Exception', DR) },
    25: { prompt: 'Sprawdź, co potrafi sterownik: wysyłanie paczkami, odczyt nadanych numerów, punkty powrotu, przewijany wynik.', hint: 'Metody supports… w DatabaseMetaData.', solution: A('', `try (Connection connection = DriverManager.getConnection("jdbc:h2:mem:")) {
    DatabaseMetaData info = connection.getMetaData();
    Map<String, Boolean> abilities = new LinkedHashMap<>();
    abilities.put("paczki (batch)", info.supportsBatchUpdates());
    abilities.put("nadane numery", info.supportsGetGeneratedKeys());
    abilities.put("punkty powrotu", info.supportsSavepoints());
    abilities.put("transakcje", info.supportsTransactions());
    abilities.put("przewijany wynik", info.supportsResultSetType(ResultSet.TYPE_SCROLL_INSENSITIVE));
    abilities.put("wiele otwartych wyników", info.supportsMultipleOpenResults());
    abilities.forEach((name, supported) -> System.out.println(name + ": " + (supported ? "tak" : "nie")));
}`) },
    26: { prompt: 'Połącz się naraz z ośmiu wątków, każdy po 20 razy. Sprawdź, że DriverManager to znosi.', hint: 'Wspólna baza i wspólny licznik w tabeli.', solution: A('', `String url = "jdbc:h2:mem:tlok;DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=10000";
try (Connection connection = DriverManager.getConnection(url); Statement statement = connection.createStatement()) {
    statement.execute("CREATE TABLE wizyty (watek INT)");
}
try (ExecutorService pool = Executors.newFixedThreadPool(8)) {
    for (int i = 1; i <= 8; i++) {
        int worker = i;
        pool.submit(() -> {
            for (int k = 0; k < 20; k++) {
                try (Connection connection = DriverManager.getConnection(url); Statement statement = connection.createStatement()) {
                    statement.executeUpdate("INSERT INTO wizyty VALUES (" + worker + ")");
                }
            }
            return null;
        });
    }
} // czeka na koniec pracy
try (Connection connection = DriverManager.getConnection(url); Statement statement = connection.createStatement();
     ResultSet rows = statement.executeQuery("SELECT COUNT(*), COUNT(DISTINCT watek) FROM wizyty")) {
    rows.next();
    System.out.println("wizyt " + rows.getInt(1) + " z " + rows.getInt(2) + " wątków"); // 160 z 8
}`) },
    27: { prompt: 'Podejrzyj każde zapytanie bez zmiany kodu, który je wysyła. Owiń Connection w pośrednika.', hint: 'Connection i Statement to interfejsy, więc działa java.lang.reflect.Proxy.', solution: A(`@SuppressWarnings("unchecked")
static <T> T spy(T target, Class<T> type) {
    return (T) Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[]{type}, (proxy, method, args) -> {
        if (method.getName().startsWith("execute") && args != null) System.out.println("SQL: " + args[0]);
        try {
            Object result = method.invoke(target, args);
            return result instanceof Statement statement && method.getName().equals("createStatement") ? spy(statement, Statement.class) : result;
        } catch (InvocationTargetException e) {
            throw e.getCause(); // prawdziwy SQLException, a nie opakowanie
        }
    });
}

`, `try (Connection connection = spy(DriverManager.getConnection("jdbc:h2:mem:"), Connection.class); Statement statement = connection.createStatement()) {
    statement.execute("CREATE TABLE t (a INT)");
    statement.executeUpdate("INSERT INTO t VALUES (7)");
    try (ResultSet rows = statement.executeQuery("SELECT a FROM t")) {
        while (rows.next()) System.out.println("wynik: " + rows.getInt(1));
    }
}`, 'Exception', ['java.lang.reflect.InvocationTargetException', 'java.lang.reflect.Proxy']) },
    28: { prompt: 'Wczytaj ustawienia bazy z tekstu w stylu application.properties i połącz się. Brakujące klucze nazwij po imieniu.', hint: 'Properties.load(new StringReader(…)).', solution: A(`static Connection connect(String text) throws Exception {
    Properties file = new Properties();
    file.load(new StringReader(text));
    List<String> missing = Stream.of("db.url", "db.user").filter(key -> file.getProperty(key, "").isBlank()).toList();
    if (!missing.isEmpty()) throw new IllegalStateException("Brakuje ustawień: " + missing);
    return DriverManager.getConnection(file.getProperty("db.url"), file.getProperty("db.user"), file.getProperty("db.password", ""));
}

`, `for (String text : List.of("db.url=jdbc:h2:mem:sklep\\ndb.user=ala\\ndb.password=x", "db.url=jdbc:h2:mem:sklep\\n#db.user=ala")) {
    try (Connection connection = connect(text)) {
        System.out.println("połączono jako " + connection.getMetaData().getUserName()); // ALA
    } catch (IllegalStateException e) {
        System.out.println(e.getMessage()); // [db.user]
    }
}`, 'Exception', DR.slice(2, 3)) },
    29: { prompt: 'Zmień bazę bez zmiany programu: ten sam kod uruchom na dwóch adresach, jeden przez własny sterownik.', hint: 'Program zna tylko DriverManager i java.sql.', solution: A(PROSTY + `static class AliasDriver extends SimpleDriver {
    @Override
    public boolean acceptsURL(String url) {
        return url.startsWith("jdbc:firma:");
    }

    @Override
    public Connection connect(String url, Properties info) throws SQLException {
        return acceptsURL(url) ? DriverManager.getConnection("jdbc:h2:mem:firma;MODE=PostgreSQL", info) : null;
    }
}

static String program(String url) throws SQLException { // nie wie, z jaką bazą rozmawia
    try (Connection connection = DriverManager.getConnection(url); Statement statement = connection.createStatement()) {
        statement.execute("CREATE TABLE ceny (cena INT)");
        statement.executeUpdate("INSERT INTO ceny VALUES (4), (6)");
        try (ResultSet rows = statement.executeQuery("SELECT SUM(cena) FROM ceny")) {
            rows.next();
            return "suma " + rows.getInt(1);
        }
    }
}

`, `DriverManager.registerDriver(new AliasDriver());
for (String url : List.of("jdbc:h2:mem:", "jdbc:firma:sklep")) System.out.println(url + ": " + program(url)); // suma 10, suma 10`, 'Exception', DR) },
    30: { prompt: 'Zbuduj narzędzie „doktor połączenia”: sprawdza adres, sterownik, logowanie i proste zapytanie, a na końcu podaje jedną radę.', hint: 'Kolejne kroki. Zatrzymaj się na pierwszym, który się nie uda.', solution: A(`static String diagnose(String url, String user, String password) {
    if (!url.startsWith("jdbc:")) return "✗ adres: powinien zaczynać się od jdbc:";
    Driver driver;
    try {
        driver = DriverManager.getDriver(url);
    } catch (SQLException e) {
        String kind = url.split(":")[1];
        return "✗ sterownik: nikt nie zna jdbc:" + kind + ":, dodaj bibliotekę albo popraw literówkę";
    }
    String who = driver.getClass().getName() + " " + driver.getMajorVersion() + "." + driver.getMinorVersion();
    try (Connection connection = DriverManager.getConnection(url, user, password)) {
        try (Statement statement = connection.createStatement(); ResultSet rows = statement.executeQuery("SELECT 1")) {
            return rows.next() ? "✓ działa: " + connection.getMetaData().getDatabaseProductName() + " przez " + who : "✗ zapytanie: pusty wynik";
        }
    } catch (SQLException e) {
        return "✗ połączenie (" + who + "): " + switch (e.getSQLState()) {
            case "28000", "28P01" -> "zły login lub hasło";
            case "90067", "08006", "08S01" -> "serwer nie odpowiada, sprawdź nazwę, port i zaporę";
            default -> "kod " + e.getSQLState();
        };
    }
}

`, `try (Connection owner = DriverManager.getConnection("jdbc:h2:mem:sejf", "szef", "tajne")) {
    for (String[] data : new String[][]{{"localhost:5432/sklep", "a", "b"}, {"jdbc:postgresq://baza/sklep", "a", "b"}, {"jdbc:h2:tcp://localhost:1/sklep", "a", "b"}, {"jdbc:h2:mem:sejf", "szef", "zle"}, {"jdbc:h2:mem:sejf", "szef", "tajne"}}) {
        System.out.println(data[0] + "\\n  " + diagnose(data[0], data[1], data[2]));
    }
}`, 'Exception', DR.slice(0, 1)) },
  },
  quiz: {
    1: Q('B', 'Czym jest sterownik JDBC?', ['Programem do rysowania tabel', 'Biblioteką, która zna konkretną bazę', 'Częścią serwera bazy', 'Klasą, którą trzeba napisać samemu'], 'Dostarczają ją twórcy bazy. Kod programu zna tylko interfejsy z java.sql.'),
    2: Q('C', 'Która baza i jej sterownik wystarczą do ćwiczeń, bo mieszczą się w jednym pliku jar?', ['Oracle', 'PostgreSQL', 'H2', 'SQL Server w wersji dla szkół'], 'H2 działa w pamięci programu, więc nie potrzebuje osobnego serwera.'),
    3: Q('B', 'Kto przechowuje listę sterowników i wybiera właściwy?', ['Connection', 'DriverManager', 'Statement', 'DatabaseMetaData po nawiązaniu połączenia'], 'Pyta sterowniki po kolei, czy rozpoznają adres.'),
    4: Q('C', 'Od której wersji Javy sterowniki rejestrują się same?', ['Java 21', 'Java 11', 'Java 6 (JDBC 4.0)', 'Java 1.1, od początku istnienia JDBC'], 'Wcześniej trzeba było ładować klasę przez Class.forName().'),
    5: Q('C', 'Jaki mechanizm znajduje sterowniki w plikach jar?', ['Garbage collector', 'Kompilator', 'ServiceLoader', 'Przegląd wszystkich klas w projekcie'], 'Czyta plik META-INF/services/java.sql.Driver, w którym jest nazwa klasy.'),
    6: Q('A', 'Po co w starym kodzie jest Class.forName("org.h2.Driver")?', ['Ładowało klasę, a ona się rejestrowała', 'Tworzyło bazę', 'Otwierało połączenie', 'Sprawdzało, czy serwer bazy odpowiada'], 'Dziś w zwykłej aplikacji można tę linię usunąć.'),
    7: Q('D', 'Która metoda sprawdza, czy sterownik zna adres?', ['isValid()', 'getURL()', 'connect()', 'acceptsURL()'], 'Patrzy na początek adresu, np. jdbc:h2:. Nie łączy się z serwerem.'),
    8: Q('A', 'Żaden sterownik nie rozpoznał adresu. Co zrobi getConnection()?', ['Rzuci SQLException', 'Zwróci null', 'Pobierze sterownik z internetu', 'Połączy się z domyślną bazą H2'], '„No suitable driver found”, kod 08001. Brakuje biblioteki albo w adresie jest literówka.'),
    9: Q('B', 'Który artefakt to sterownik PostgreSQL?', ['com.h2database:h2', 'org.postgresql:postgresql', 'java.sql:postgres', 'org.springframework:postgres-client'], 'W Spring Boot wersję zwykle podaje już sam Boot.'),
    10: Q('B', 'Który artefakt to dziś sterownik MySQL?', ['org.mysql:driver', 'com.mysql:mysql-connector-j', 'mysql:mysql-jdbc-old', 'com.oracle:mysql-database-server'], 'Dawniej nazywał się mysql:mysql-connector-java. W starych poradnikach spotkasz tę nazwę.'),
    11: J('A', 'Tylko sterownik H2 w projekcie. Co wypisze:', ['org.h2.Driver', 'H2', 'java.sql.Driver', 'org.h2.jdbc.JdbcConnection'], 'Driver to interfejs, a konkretną klasę dostarcza biblioteka H2.', 'DriverManager.drivers()\n    .map(driver -> driver.getClass().getName())\n    .forEach(System.out::println);'),
    12: J('A', 'Co wypisze:', ['true false', 'true true', 'false true', 'Błąd, bo baza nie istnieje'], 'H2 rozpoznaje tylko adresy zaczynające się od jdbc:h2:. Istnienia bazy nie sprawdza.', 'var driver = DriverManager.getDriver("jdbc:h2:mem:");\nSystem.out.println(driver.acceptsURL("jdbc:h2:./brak")\n    + " " + driver.acceptsURL("jdbc:mysql://brak"));'),
    13: J('C', 'Tylko sterownik H2 w projekcie. Co się stanie?', ['Wypisze true', 'Wypisze null', 'SQLException, brak sterownika', 'Błąd kompilacji, nieznany adres'], 'Adres jest zwykłym tekstem, więc kompilator nic nie zauważy.', 'Connection other = DriverManager.getConnection("jdbc:postgresql://localhost/sklep");\nSystem.out.println(other.isValid(1));', [], { ocz: 'BLAD 08001' }),
    14: J('D', 'Co się stanie?', ['Połączy się z H2', 'Utworzy bazę o nazwie H2', 'Wypisze false', 'SQLException, brak sterownika'], 'Sterownik porównuje początek adresu dokładnie. Ma być jdbc:h2:, małymi literami.', 'Connection other = DriverManager.getConnection("jdbc:H2:mem:sklep");\nSystem.out.println(other.isValid(1));', [], { ocz: 'BLAD 08001' }),
    15: J('D', 'Co wypisze:', ['Błąd', 'jdbc:postgresql', 'false', 'null'], 'Sterownik zapytany wprost zwraca null: „to nie mój adres”. Wyjątek dopiero robi z tego DriverManager.', 'var driver = DriverManager.getDriver("jdbc:h2:mem:");\nSystem.out.println(driver.connect("jdbc:postgresql://baza/sklep", new Properties()));'),
    16: J('D', 'Co wypisze:', ['2', '0', 'Błąd, już zarejestrowany', '1'], 'Klasa ładuje się tylko raz, a sterownik już był na liście.', 'Class.forName("org.h2.Driver");\nSystem.out.println(DriverManager.drivers().count());'),
    17: J('A', 'Co się stanie?', ['ClassNotFoundException', 'SQLException', 'Wypisze gotowe', 'Biblioteka zostanie pobrana sama'], 'Nie ma takiej klasy w projekcie. To jeszcze nie jest łączenie z bazą.', 'Class.forName("com.mysql.cj.jdbc.Driver");\nSystem.out.println("gotowe");', [], { ocz: 'BLAD ClassNotFoundException' }),
    18: J('C', 'Co się stanie?', ['Wypisze H2', 'Wypisze true', 'SQLException, brak sterownika', 'Baza H2 usunie wszystkie swoje dane'], 'Biblioteka nadal jest w projekcie, ale nikt nie odpowiada już na adresy jdbc:h2:.', 'var driver = DriverManager.getDriver("jdbc:h2:mem:");\nDriverManager.deregisterDriver(driver);\ntry {\n    Connection other = DriverManager.getConnection("jdbc:h2:mem:");\n    System.out.println(other.isValid(1));\n} finally {\n    DriverManager.registerDriver(driver);\n}', [], { ocz: 'BLAD 08001' }),
    19: J('D', 'Co wypisze:', ['SA', 'puste miejsce', 'ala', 'ALA'], 'Login można podać w Properties pod kluczem user. H2 zapisuje go wielkimi literami.', 'Properties settings = new Properties();\nsettings.setProperty("user", "ala");\nsettings.setProperty("password", "x");\ntry (Connection other = DriverManager.getConnection("jdbc:h2:mem:", settings)) {\n    System.out.println(other.getMetaData().getUserName());\n}'),
    20: J('C', 'Co się stanie?', ['Połączy się, ignorując opcję', 'Wypisze false', 'SQLException, nieznana opcja', 'Opcja zostanie poprawiona na LOCK_TIMEOUT'], 'H2 odrzuca nieznane opcje w adresie, ale te same podane przez Properties pomija po cichu. Sprawdzaj pisownię.', 'Connection other = DriverManager.getConnection("jdbc:h2:mem:;LOK_TIMEOUT=500");\nSystem.out.println(other.isValid(1));', [], { ocz: 'BLAD 90113' }),
    21: Q('C', '„No suitable driver found for jdbc:postgresql://…”. Co sprawdzasz?', ['Hasło', 'Czy tabela istnieje', 'Zależność ze sterownikiem i początek adresu', 'Czy serwer bazy jest włączony i odpowiada'], 'Do serwera program jeszcze nawet nie próbował się odezwać.'),
    22: Q('B', '„Connection refused”. Co to mówi o sterowniku?', ['Brakuje go', 'Jest i próbował się połączyć', 'Ma złą wersję', 'Jest go za dużo, czyli dwie wersje naraz'], 'Szukaj w serwerze, porcie, nazwie komputera i zaporze.'),
    23: Q('D', '„Password authentication failed”. Co już na pewno działa?', ['Nic', 'Tylko sterownik', 'Wszystkie tabele', 'Sterownik, sieć i serwer'], 'Serwer odpowiedział, więc zostaje login, hasło lub uprawnienia.'),
    24: Q('D', 'Sterownik ma scope test. Co się stanie?', ['Nic złego', 'Nie skompiluje się', 'Testy nie przejdą', 'Testy przejdą, a aplikacja nie połączy się z bazą'], 'W gotowej aplikacji nie będzie tej biblioteki. Właściwy jest runtime.'),
    25: Q('A', 'Który scope pasuje do sterownika w zwykłej aplikacji?', ['runtime', 'test', 'provided', 'import, bo sterownik importuje klasy'], 'Kod używa java.sql, więc przy kompilacji sterownik nie jest potrzebny.'),
    26: Q('A', 'Kiedy provided ma sens?', ['Gdy sterownik daje serwer aplikacji', 'Zawsze', 'W testach', 'Gdy baza działa na innym komputerze'], 'Np. leży w katalogu lib serwera Tomcat. Do aplikacji go wtedy nie pakujesz.'),
    27: Q('A', 'Co oznacza „jdbc:mysql:” na początku adresu?', ['Dla którego sterownika jest adres', 'Nazwę bazy', 'Login', 'Numer portu, na którym czeka serwer'], 'Reszta adresu ma już format tej konkretnej bazy.'),
    28: Q('B', 'Jaki jest domyślny port PostgreSQL?', ['3306', '5432', '8080', '9092'], '3306 to MySQL, a 9092 serwer H2. Gdy portu nie podasz, sterownik użyje domyślnego.'),
    29: Q('C', 'Gdzie H2 oddziela opcje w adresie?', ['Po znaku ?', 'Po przecinku', 'Po średniku', 'Po znaku #, jak w stronach WWW'], 'jdbc:h2:mem:sklep;LOCK_TIMEOUT=3000. PostgreSQL i MySQL używają ? oraz &.'),
    30: Q('A', 'Skopiowano opcję z PostgreSQL do adresu MySQL. Czego się spodziewać?', ['Że nie zadziała lub ma inną nazwę', 'Że zadziała tak samo', 'Że zmieni bazę', 'Że sterownik przetłumaczy ją automatycznie'], 'Opcje należą do sterownika, a nie do JDBC. Sprawdź jego dokumentację.'),
    31: Q('C', 'Serwer bazy zaktualizowano o trzy duże wersje. Co ze sterownikiem?', ['Zawsze zadziała', 'Zaktualizuje się sam', 'Sprawdzić zgodność i podnieść wersję', 'Usunąć, bo nowy serwer go nie potrzebuje'], 'Stary sterownik może nie znać nowego sposobu logowania lub typów.'),
    32: Q('B', 'W projekcie są dwie wersje tego samego sterownika. Jak to znaleźć?', ['Liczyć tabele', 'mvn dependency:tree', 'SELECT version()', 'Porównać rozmiary wszystkich klas w projekcie'], 'Zostaw jedną. Inaczej klasy z obu wersji mogą się pomieszać.'),
    33: Q('B', 'Skąd Spring Boot bierze wersję sterownika, gdy jej nie podasz?', ['Losuje', 'Z własnej listy sprawdzonych wersji', 'Z bazy', 'Zawsze najnowszą z internetu przy starcie'], 'To zarządzanie zależnościami w rodzicu projektu. Możesz ją świadomie zmienić.'),
    34: Q('C', 'Dwa sterowniki przyjmują ten sam adres. Który się połączy?', ['Nowszy', 'Oba', 'Pierwszy na liście', 'Ten, który ma krótszą nazwę klasy'], 'Gdy zwróci połączenie, reszta nie jest już pytana.'),
    35: Q('C', 'Pierwszy pasujący sterownik rzucił SQLException. Co zrobi DriverManager?', ['Zakończy program', 'Zwróci null', 'Zapyta następne sterowniki', 'Spróbuje jeszcze raz tym samym'], 'Gdy nikt inny się nie połączy, zobaczysz ten pierwszy błąd.'),
    36: Q('D', 'Czemu connect() zwraca null dla cudzego adresu, a nie wyjątek?', ['Przez pomyłkę', 'Bo jest szybciej', 'Bo Java nie zna wyjątków', 'Bo to zwykła odpowiedź: „pytaj dalej”'], 'Wyjątek znaczyłby, że adres jest mój, ale łączenie się nie udało.'),
    37: Q('C', 'Czy DriverManager może być używany z wielu wątków?', ['Nie', 'Tylko dla H2', 'Tak', 'Tak, ale tylko do odczytu listy sterowników'], 'Ale samo Connection lepiej trzymać w jednym wątku.'),
    38: Q('D', 'Co ustawia DriverManager.setLoginTimeout(5)?', ['Długość sesji', 'Czas zapytania', 'Liczbę prób', 'Najwyżej 5 sekund czekania na połączenie'], 'O ile sterownik to obsługuje. Pewniejsza bywa jego własna opcja, np. connectTimeout.'),
    39: Q('B', 'Czemu brak limitu łączenia jest groźny?', ['Zużywa dysk', 'Wątki mogą czekać minutami na martwy serwer', 'Baza zmieni hasło', 'Sterownik wyrejestruje się po pierwszej próbie'], 'Po chwili wszystkie wątki serwera stoją i strona przestaje odpowiadać.'),
    40: Q('A', 'Do czego przydaje się DriverManager.setLogWriter()?', ['Do podejrzenia, co dzieje się przy łączeniu', 'Do zapisu danych', 'Do kopii bazy', 'Do wysyłania logów na serwer bazy danych'], 'W gotowej aplikacji go nie włączaj, bo w logu może się znaleźć adres.'),
    41: Q('B', 'Co robi P6Spy?', ['Szuka wirusów', 'Udaje sterownik i zapisuje zapytania', 'Tworzy indeksy', 'Usuwa powtórzone zapytania z kodu'], 'Zmieniasz adres na jdbc:p6spy:… i widzisz SQL razem z czasem.'),
    42: Q('B', 'Co się stanie po użyciu adresu jdbc:tc:postgresql:17:///test?', ['Błąd składni', 'Testcontainers uruchomi bazę w Dockerze', 'Połączy z produkcją', 'Powstanie plik tekstowy o nazwie test'], 'To też sterownik pośredni. Startuje bazę i oddaje połączenie prawdziwego sterownika.'),
    43: Q('D', 'Czemu własny pośrednik da się zrobić bez zmiany programu?', ['Bo Java na to nie pozwala', 'Bo SQL jest prosty', 'Bo DriverManager jest otwarty na pliki', 'Bo program zna tylko interfejsy'], 'Dostaje obiekt, który jest Connection, i nie wie, kto stoi za nim.'),
    44: Q('D', 'Co odróżnia java.sql.Driver od org.h2.Driver?', ['Nic', 'Pierwszy jest nowszy', 'Drugi jest interfejsem', 'Pierwszy to umowa, drugi ją wypełnia'], 'Każda baza ma własną klasę, która implementuje ten sam interfejs.'),
    45: Q('B', 'Jak najszybciej sprawdzić, czy sterownik w ogóle jest?', ['Zapytać bazę', 'Wypisać DriverManager.drivers()', 'Zrestartować komputer', 'Policzyć tabele przez DatabaseMetaData'], 'Do tego nie trzeba działającego serwera.'),
    46: Q('C', 'Czego nie zrobi sterownik?', ['Nie wyśle SQL', 'Nie odczyta wyniku', 'Nie poprawi złego zapytania', 'Nie zamieni liczby z bazy na int'], 'SQL przechodzi przez niego prawie bez zmian. Błąd zgłosi dopiero baza.'),
    47: Q('A', 'Czy ten sam sterownik PostgreSQL połączy się z serwerem w wersji 14 i 17?', ['Zwykle tak', 'Nigdy', 'Tylko z 17', 'Tak, ale po ponownej kompilacji programu'], 'Jedna wersja sterownika obsługuje wiele wersji serwera. Zakres podaje dokumentacja.'),
    48: Q('B', 'Zmieniasz MySQL na PostgreSQL. Co na pewno trzeba zmienić?', ['Każdą klasę Javy', 'Zależność i adres', 'Nazwy metod JDBC', 'Wszystkie pętle z rows.next()'], 'Do tego sprawdź zapytania używające funkcji tylko z MySQL.'),
    49: Q('C', 'Kod używa klasy PGobject z pakietu org.postgresql. Jaka jest cena?', ['Żadna', 'Wolniejszy start', 'Kod jest związany z PostgreSQL', 'Program przestanie działać w Javie 21'], 'Czasem warto, np. dla JSONB. Trzymaj to w jednym miejscu.'),
    50: Q('D', 'Jak dostać się do dodatkowych metod sterownika z obiektu Connection?', ['Rzutować i mieć nadzieję', 'Nie da się', 'connection.toString()', 'connection.unwrap(PGConnection.class)'], 'Zwykłe rzutowanie zawiedzie, gdy połączenie pochodzi z puli, bo jest owinięte.'),
    51: Q('A', 'Czy w Spring Boot trzeba podawać driver-class-name?', ['Zwykle nie, wynika z adresu', 'Zawsze', 'Tylko dla H2', 'Tak, razem z pełną ścieżką do pliku jar'], 'spring.datasource.url wystarczy, o ile sterownik jest w projekcie.'),
    52: Q('D', '„Failed to determine a suitable driver class” w Spring Boot. Najczęstsza przyczyna?', ['Zły SELECT', 'Za mało pamięci', 'Brak tabel', 'Brak spring.datasource.url'], 'Często wczytał się inny profil i plik z ustawieniami został pominięty.'),
    53: Q('A', 'Adres to „${DB_URL}”, dosłownie z klamrami. Co się stało?', ['Zmienna nie została podstawiona', 'Baza ma taką nazwę', 'To poprawny adres', 'Sterownik wymaga klamer wokół adresu'], 'Ustaw zmienną środowiskową tam, gdzie działa aplikacja.'),
    54: Q('D', 'Gdzie nie powinno być hasła?', ['W sejfie haseł', 'W zmiennej środowiskowej', 'W pamięci programu', 'W adresie wypisywanym do logu'], 'Podawaj je osobno. Adres łatwo trafia do logów i zgłoszeń błędów.'),
    55: Q('D', 'Użytkownik strony może wpisać fragment adresu JDBC. Czemu to groźne?', ['Adres będzie za długi', 'Zmieni kolor strony', 'Nic nie grozi', 'Opcje sterownika potrafią czytać pliki lub uruchamiać kod'], 'Przyjmuj tylko nazwę z gotowej listy, a adres składaj sam.'),
    56: Q('D', 'Sterownik MySQL w aplikacji z PostgreSQL. Co zrobić?', ['Zostawić na zapas', 'Zmienić mu nazwę', 'Zarejestrować dwa razy', 'Usunąć z projektu'], 'Każda zbędna biblioteka to dłuższy start i kolejne aktualizacje bezpieczeństwa.'),
    57: Q('C', 'Skąd dowiesz się o luce w sterowniku?', ['Z testów jednostkowych', 'Z SELECT', 'Ze skanera zależności, np. Dependabot', 'Z komunikatu, który pokaże użytkownik'], 'Sterownik to kod jak każdy inny, więc aktualizuj go regularnie.'),
    58: Q('C', 'Tomcat przy zatrzymaniu aplikacji ostrzega o niewyrejestrowanym sterowniku. O co chodzi?', ['Baza jest pełna', 'Zły port', 'Lista trzyma klasę zamkniętej aplikacji', 'Sterownik nie zapisał ostatnich danych'], 'To mały wyciek pamięci. Porządna pula połączeń sprząta przy zamykaniu.'),
    59: Q('A', 'Aplikacja startuje szybciej niż baza w Dockerze. Co zrobić?', ['Ponawiać łączenie z limitem prób', 'Usunąć sterownik', 'Uruchomić ją dwa razy', 'Czekać zawsze równo dziesięć minut'], 'W Compose pomaga też healthcheck i depends_on z warunkiem service_healthy.'),
    60: Q('D', 'Których błędów łączenia nie warto ponawiać?', ['Przerwanej sieci', 'Startującego serwera', 'Chwilowego przeciążenia', 'Złego hasła i nieznanego adresu'], 'Wynik będzie ten sam, a po wielu próbach konto może zostać zablokowane.'),
    61: Q('D', 'Dlaczego przerwa między próbami powinna rosnąć?', ['Tak chce JDBC', 'Dla ładnego logu', 'Żeby oszczędzać dysk', 'Żeby nie dobijać serwera, który dopiero wstaje'], '100 ms, 200 ms, 400 ms. Dodaj trochę losowości, gdy kopii aplikacji jest dużo.'),
    62: Q('D', 'Co sprawdzi connection.isValid(2) zaraz po połączeniu?', ['Hasło administratora', 'Wersję Javy', 'Liczbę tabel', 'Czy baza odpowiada'], 'Liczba oznacza limit czekania w sekundach.'),
    63: Q('A', 'Co to jest typ 4 sterownika?', ['Napisany w całości w Javie', 'Działający tylko w Windows', 'Wymagający programu bazy na komputerze', 'Czwarta wersja standardu SQL w bazie'], 'Wystarczy plik jar. Dzisiejsze sterowniki dużych baz są właśnie takie.'),
    64: Q('B', 'Co mówi driver.jdbcCompliant()?', ['Czy sterownik jest szybki', 'Czy przeszedł pełne testy zgodności', 'Czy baza działa', 'Czy sterownik ma najnowszą wersję'], 'PostgreSQL zwraca false, a mimo to jest świetnym wyborem.'),
    65: Q('C', 'Skąd program wie, że baza obsługuje wysyłanie paczkami?', ['Z nazwy', 'Z rozmiaru', 'supportsBatchUpdates() w metadanych', 'Trzeba spróbować i czekać na błąd'], 'DatabaseMetaData ma wiele takich metod. Przydają się w kodzie dla różnych baz.'),
    66: Q('D', 'Aplikacja działa w IDE, a z pliku jar „No suitable driver”. Co podejrzewasz?', ['Zły SELECT', 'Za stary monitor', 'Brak uprawnień do tabeli', 'Sterownik nie trafił do jara'], 'Zwykły jar nie zawiera zależności. Spring Boot pakuje je razem z aplikacją.'),
    67: Q('A', 'Sklejono dwa jary w jeden i zginął plik META-INF/services. Skutek?', ['Sterownik się nie zarejestruje', 'Program będzie mniejszy i szybszy', 'Nic', 'Baza straci część swoich tabel'], 'Wtyczka do sklejania musi łączyć te pliki. W Maven Shade robi to ServicesResourceTransformer.'),
    68: Q('A', 'Sterownik jest w kodzie jako new org.h2.Driver(). Co jest nie tak?', ['Kod zna konkretną bazę', 'Nie skompiluje się', 'Działa dwa razy wolniej', 'Rejestruje się wtedy po raz drugi'], 'Zmiana bazy wymagałaby zmian w Javie. Wystarczy adres w ustawieniach.'),
    69: Q('B', 'Kiedy powstaje pierwsze połączenie z siecią?', ['Przy dodaniu zależności', 'Przy getConnection()', 'Przy acceptsURL()', 'Przy wczytaniu klasy sterownika do pamięci'], 'Samo sprawdzenie adresu i rejestracja działają bez serwera.'),
    70: Q('B', 'Co zwraca DriverManager.getDriver(url)?', ['Connection', 'Sterownik, który zna adres', 'Tekst z nazwą', 'Listę wszystkich sterowników w projekcie'], 'Gdy żaden nie pasuje, rzuca SQLException z kodem 08001.'),
    71: Q('B', 'W logu: „relation "zakupy" does not exist”. Czy to wina sterownika?', ['Tak, brakuje go', 'Nie, baza odpowiedziała na zapytanie', 'Tak, ma złą wersję', 'Tak, bo sterownik tworzy tabele'], 'Wszystko po drodze działa. Szukaj w nazwie, schemacie albo migracjach.'),
    72: Q('B', 'Co jest w pliku META-INF/services/java.sql.Driver?', ['Hasło', 'Nazwa klasy sterownika', 'Adres bazy', 'Cały kod sterownika w postaci tekstu'], 'Np. org.h2.Driver. Dzięki temu Java wie, co załadować.'),
    73: Q('C', 'Czy można mieć w projekcie sterowniki H2 i PostgreSQL naraz?', ['Nie', 'Tak, ale tylko w testach', 'Tak, o wyborze decyduje adres', 'Tak, a zapytania trafią wtedy do obu baz'], 'Częsty układ: H2 do prób lokalnych, PostgreSQL na serwerze.'),
    74: Q('A', 'Czym różni się sterownik od puli połączeń?', ['Sterownik łączy, pula przechowuje gotowe połączenia', 'Niczym', 'Pula zna język bazy', 'Sterownik działa tylko wtedy, gdy nie ma puli'], 'HikariCP używa sterownika pod spodem i oddaje Ci połączenia na chwilę.'),
    75: Q('B', 'Dwie aplikacje na jednym serwerze Tomcat potrzebują różnych wersji sterownika. Gdzie go trzymać?', ['We wspólnym katalogu lib', 'W każdej aplikacji osobno', 'W bazie', 'W katalogu domowym administratora serwera'], 'Każda aplikacja ładuje własne klasy, więc wersje się nie pogryzą.'),
    76: Q('D', 'Test ma sprawdzić zachowanie przy awarii bazy. Prosty sposób?', ['Wyłączyć komputer', 'Usunąć tabelę', 'Nie testować', 'Sterownik na niby, który rzuca SQLException'], 'Rejestrujesz go na czas testu pod własnym adresem i usuwasz po teście.'),
    77: Q('D', 'Test wyrejestrował H2 i nie przywrócił. Co z innymi testami?', ['Nic', 'Będą szybsze', 'Same go przywrócą', 'Mogą padać z „No suitable driver”'], 'Lista jest wspólna dla całego programu. Przywracaj w finally.'),
    78: Q('D', 'Co wypisać w logu przy starcie aplikacji?', ['Login i hasło', 'Wszystkie tabele', 'Nic', 'Nazwę i wersję bazy oraz sterownika'], 'Przy zgłoszeniu błędu od razu wiadomo, z czym rozmawia aplikacja.'),
    79: Q('B', 'Jak zmusić sterownik PostgreSQL do szyfrowania i sprawdzenia serwera?', ['ssl=może', 'sslmode=verify-full', 'Dłuższe hasło', 'Zmiana portu na 443, jak w HTTPS'], 'Samo require szyfruje, ale nie sprawdza, czy po drugiej stronie jest właściwy serwer.'),
    80: Q('C', 'Kto tłumaczy typ INTEGER z bazy na int w Javie?', ['Kompilator', 'DriverManager', 'Sterownik', 'Programista w każdej pętli osobno'], 'Dlatego rows.getInt() działa tak samo dla każdej bazy.'),
    81: Q('C', 'Która para pasuje do siebie?', ['jdbc:h2: i mysql-connector-j', 'jdbc:mysql: i postgresql', 'jdbc:postgresql: i org.postgresql', 'jdbc:mariadb: i com.h2database'], 'Początek adresu i biblioteka muszą dotyczyć tej samej bazy.'),
    82: Q('C', 'Co nie zależy od sterownika?', ['Opcje w adresie', 'Szybkość łączenia', 'Metoda rows.next()', 'Zakres obsługiwanych wersji serwera'], 'To część standardu JDBC, więc wygląda tak samo dla każdej bazy.'),
    83: Q('D', 'Sterownik działa, ale każde zapytanie trwa 40 ms, choć baza liczy je w 1 ms. Co podejrzewasz?', ['Zły sterownik', 'Brak indeksu', 'Zbyt krótki adres', 'Odległość w sieci'], 'Każde zapytanie to podróż tam i z powrotem. Pomaga mniej zapytań albo bliższy serwer.'),
    84: Q('A', 'Czemu sterownik nie jest częścią JDK?', ['Baz jest wiele i mają własne tempo wydań', 'Jest tajny', 'Jest za duży', 'Bo JDK zawiera już osobny serwer bazy'], 'JDK daje interfejsy, a każdy producent swoją implementację.'),
    85: Q('A', 'Jak nazywa się taki podział: interfejs w JDK, klasy w bibliotece?', ['SPI, interfejs dla dostawców', 'MVC', 'REST', 'ORM, czyli mapowanie obiektów na tabele'], 'Tak samo działają inne części Javy, np. dostawcy kryptografii.'),
    86: Q('B', 'Kolega dodał jar sterownika ręcznie do IDE. Co będzie na serwerze?', ['Zadziała', 'Zabraknie go', 'Serwer pobierze go sam', 'IDE wyśle go razem z pierwszym zapytaniem'], 'Zależność wpisuj do pom.xml lub build.gradle, wtedy każdy ma to samo.'),
    87: Q('B', 'Jak sprawdzić wersję sterownika działającą na serwerze?', ['Zapytać kolegę', 'getMetaData().getDriverVersion()', 'Po dacie w systemie', 'Przez SELECT COUNT(*) z dowolnej tabeli'], 'Podaje to, co naprawdę zostało załadowane, a nie to, co miało być.'),
    88: Q('C', 'Czy sterownik chroni przed SQL Injection?', ['Tak, zawsze', 'Nigdy', 'Tylko gdy użyjesz parametrów', 'Tak, bo usuwa apostrofy z każdego tekstu'], 'Sklejony SQL wyśle bez pytania. Bezpieczny jest PreparedStatement ze znakami zapytania.'),
    89: Q('C', 'Kiedy naprawdę potrzebne jest registerDriver()?', ['Przy każdym starcie', 'Przed SELECT', 'Przy własnym sterowniku bez pliku services', 'Zawsze wtedy, gdy baza działa w Dockerze'], 'Zwykłe sterowniki mają taki plik i zapisują się na listę same.'),
    90: Q('C', 'Co jest pierwszym krokiem w getConnection()?', ['Wysłanie hasła', 'Utworzenie bazy', 'Znalezienie sterownika dla adresu', 'Sprawdzenie, jakie tabele są w bazie'], 'Dopiero potem sterownik otwiera połączenie i loguje się.'),
    91: Q('B', 'Rekrutacja: „jak działa DriverManager?”', ['Tworzy bazę', 'Pyta sterowniki po kolei, który zna adres', 'Zarządza pulą', 'Tłumaczy SQL z jednej bazy na drugą'], 'Dodaj, że sterowniki rejestrują się same dzięki ServiceLoader.'),
    92: Q('B', 'Rekrutacja: „czy Class.forName jest potrzebne?”', ['Tak, zawsze', 'Od JDBC 4.0 zwykle nie', 'Tak, przed każdym SELECT', 'Tak, bo inaczej kod się nie skompiluje'], 'Wyjątkiem bywają stare serwery z nietypowym ładowaniem klas.'),
    93: Q('A', 'Rekrutacja: „DriverManager czy DataSource?”', ['W aplikacji DataSource z pulą, w małym programie DriverManager', 'Zawsze DriverManager', 'To to samo', 'DataSource działa tylko z bazą Oracle'], 'DriverManager za każdym razem otwiera nowe połączenie.'),
    94: Q('A', 'Które zdanie jest fałszywe?', ['Brak sterownika wykrywa kompilator', 'Sterownik to biblioteka', 'Adres wskazuje sterownik', 'Sterownik rejestruje się sam'], 'Kod zna tylko java.sql, więc skompiluje się także bez sterownika.'),
    95: Q('A', 'Po wdrożeniu „No suitable driver”, lokalnie działa. Dwie najczęstsze przyczyny?', ['Brak biblioteki w paczce lub inny adres', 'Zły SELECT lub brak indeksu', 'Za mało tabel', 'Różne strefy czasowe na obu komputerach'], 'Wypisz listę sterowników i adres bez hasła. Zwykle od razu widać winnego.'),
    96: Q('A', 'Kod 08001. Co zrobić najpierw?', ['Sprawdzić adres litera po literze', 'Zmienić hasło', 'Usunąć tabelę', 'Dodać indeks na kolumnie z kluczem'], 'Potem zależność, a na końcu dostępność serwera: PostgreSQL używa 08001 także przy braku odpowiedzi.'),
    97: Q('B', 'Ułóż kroki szukania przyczyny.', ['Hasło, tabela, sterownik, adres', 'Adres, sterownik, serwer, logowanie', 'Tabela, indeks, adres', 'Logowanie, sterownik, tabela, adres'], 'Idziesz tą samą drogą co połączenie, więc zatrzymasz się w miejscu awarii.'),
    98: Q('A', 'Który adres jest poprawny?', ['jdbc:postgresql://baza:5432/sklep', 'postgresql:jdbc://baza/sklep', 'jdbc:postgresql:5432:baza:sklep', 'jdbc://postgresql/baza/5432/sklep'], 'Kolejno: jdbc, baza, serwer, port, nazwa bazy.'),
    99: Q('C', 'Co musi się zgadzać, żeby program ruszył na nowym komputerze?', ['Kolor motywu IDE', 'Nazwa użytkownika Windows', 'Zależność, adres i działająca baza', 'Ta sama wersja przeglądarki internetowej'], 'Dlatego projekty mają opis uruchomienia albo plik docker-compose.yml.'),
    100: Q('D', 'Które zdanie podsumowuje lekcję?', ['Sterownik pisze się dla każdej tabeli', 'DriverManager przechowuje dane', 'Sterownik zastępuje serwer bazy', 'Dodaj sterownik, podaj dobry adres, resztę zrobi Java'], 'A gdy coś nie działa, kod błędu powie, na którym etapie.'),
  },
  grafiki: [
    { plik: 'q-etapy', pytania: [21, 22, 23, 97], svg: ['warstwy', { title: 'Na którym etapie padło łączenie?',
      alt: 'No suitable driver to zły adres lub brak biblioteki, connection refused to serwer, password authentication failed to logowanie, relation does not exist to zapytanie.',
      rows: [{ name: 'sterownik', desc: 'No suitable driver found', tag: 'adres, zależność', tone: 'no' }, { name: 'sieć', desc: 'Connection refused', tag: 'serwer, port', tone: 'host' }, { name: 'logowanie', desc: 'password authentication failed', tag: 'login, hasło', tone: 'vio' }, { name: 'zapytanie', desc: 'relation does not exist', tag: 'nazwa tabeli', tone: 'net' }], note: 'Każdy kolejny błąd znaczy, że wcześniejsze etapy się udały.' }] },
    { plik: 'q-jar', pytania: [24, 25, 66], svg: ['tabele', { title: 'Czy sterownik trafi do działającej aplikacji?',
      alt: 'Runtime działa w testach i aplikacji, test tylko w testach, provided liczy na serwer, brak zależności nigdzie.',
      tables: [{ name: 'scope w pom.xml', cols: ['scope', 'testy', 'gotowa aplikacja'], rows: [['runtime', 'jest', 'jest'], ['test', 'jest', 'brak'], ['provided', 'jest', 'daje go serwer'], ['brak wpisu', 'brak', 'brak']], cell: { '0,1': 'ok', '0,2': 'ok', '1,1': 'ok', '1,2': 'no', '2,1': 'ok', '2,2': 'host', '3,1': 'no', '3,2': 'no' } }], note: 'Kompilacja uda się w każdym z tych przypadków.' }] },
    { plik: 'q-adres', pytania: [27, 28, 98], svg: ['rozbior', { title: 'Adres JDBC po kawałku', alt: 'Adres składa się z jdbc, rodzaju bazy mysql, serwera, portu 3306 i nazwy bazy sklep.',
      parts: [{ code: 'jdbc:', name: 'zawsze', desc: 'tak samo', tone: 'net' }, { code: 'mysql:', name: 'baza', desc: 'wybiera sterownik', tone: 'vio' }, { code: '//baza', name: 'serwer', desc: 'nazwa lub IP', tone: 'host' }, { code: ':3306', name: 'port', desc: 'można pominąć', tone: 'host' }, { code: '/sklep', name: 'nazwa bazy', desc: 'na serwerze', tone: 'ok' }], note: 'Każda baza ma własny format części za swoją nazwą.' }] },
    { plik: 'q-posrednik', pytania: [41, 42, 43], svg: ['przeplyw', { title: 'Pośrednik, który udaje sterownik',
      alt: 'Program wysyła zapytanie do pośrednika, ten je zapisuje i przekazuje prawdziwemu sterownikowi, a on bazie.',
      steps: [{ code: 'program', lines: ['bez zmian', 'w kodzie'], tone: 'net' }, { code: 'pośrednik', lines: ['zapisuje SQL', 'i czas'], tone: 'vio' }, { code: 'sterownik', lines: ['prawdziwy,', 'np. PostgreSQL'], tone: 'host' }, { code: 'baza', lines: ['widzi zwykłe', 'zapytanie'], tone: 'ok' }], note: 'Zmienia się tylko adres, np. jdbc:p6spy:postgresql://…' }] },
    { plik: 'q-ponawianie', pytania: [59, 60, 61], svg: ['tabele', { title: 'Aplikacja czeka, aż baza wstanie',
      alt: 'Trzy próby z rosnącą przerwą. Dwie pierwsze odrzucone, trzecia udana.',
      tables: [{ name: 'próby łączenia', cols: ['próba', 'wynik', 'przerwa'], rows: [['1', 'serwer nie odpowiada', '100 ms'], ['2', 'serwer nie odpowiada', '200 ms'], ['3', 'połączono', '']], cell: { '0,1': 'host', '1,1': 'host', '2,1': 'ok' } }], note: 'Złe hasło lub nieznany adres kończą próby od razu.' }] },
  ],
};
