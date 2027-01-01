// 13/16: sekcje dodatkowe (programy uruchamiane przez hib.sh, wynik po "// Wynik:")
const IMP = `import java.nio.charset.StandardCharsets;
import ch.qos.logback.classic.LoggerContext;
import ch.qos.logback.classic.joran.JoranConfigurator;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;`;
const LOAD = `static LoggerContext context() { return (LoggerContext) LoggerFactory.getILoggerFactory(); }

static void load(String xml) throws Exception {                 // zastepuje plik logback.xml
    context().reset();
    JoranConfigurator configurator = new JoranConfigurator();
    configurator.setContext(context());
    configurator.doConfigure(new ByteArrayInputStream(xml.getBytes(StandardCharsets.UTF_8)));
}`;
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: jeden kod, sześć konfiguracji', t: 'Metoda `work()` zawsze robi to samo: jeden `debug` i jeden `info`. Zmienia się tylko konfiguracja.\n\n1. **Root INFO.** Przechodzi tylko `info`.\n2. **DEBUG dla pakietu.** Próg daje `com.sklep`, a wypisuje konsola roota, choć root ma INFO.\n3. **Podobna nazwa.** `com.sklepik` to inna gałąź, więc nic się nie zmienia.\n4. **Appender podpięty dwa razy.** Każdy wpis wychodzi podwójnie.\n5. **Literówka w poziomie.** `INF` zamienia się w DEBUG. Bez ostrzeżenia na ekranie.\n6. **Literówka w `ref`.** Cisza. Dopiero lista uwag Logbacka zdradza powód.\n\nPunkty 5 i 6 zapamiętaj najlepiej. Na prawdziwym serwerze odkrywa się je zwykle za późno.', k: `${IMP}

${LOAD}

static void run(String title, String levels) throws Exception {
    System.out.println(title);
    load("<configuration><appender name='C' class='ch.qos.logback.core.ConsoleAppender'>"
            + "<encoder><pattern>%-5level %logger{0} - %msg%n</pattern></encoder></appender>" + levels + "</configuration>");
    work();
}

static void work() {
    Logger log = LoggerFactory.getLogger("com.sklep.OrderService");
    log.debug("szczegol");
    log.info("zamowienie 7");
}

String root = "<root level='INFO'><appender-ref ref='C'/></root>";
run("1. root INFO", root);
run("2. com.sklep DEBUG", "<logger name='com.sklep' level='DEBUG'/>" + root);
run("3. com.sklepik DEBUG", "<logger name='com.sklepik' level='DEBUG'/>" + root);
run("4. konsola w loggerze i w root", "<logger name='com.sklep'><appender-ref ref='C'/></logger>" + root);
run("5. INF zamiast INFO", root.replace("INFO", "INF"));
context().getStatusManager().clear();
run("6. zly ref", root.replace("'C'", "'KONSOLA'"));
context().getStatusManager().getCopyOfStatusList().stream().filter(s -> s.getLevel() > 0)
        .forEach(s -> System.out.println("   uwaga Logbacka: " + s.getMessage()));
// Wynik:
// 1. root INFO
// INFO  OrderService - zamowienie 7
// 2. com.sklep DEBUG
// DEBUG OrderService - szczegol
// INFO  OrderService - zamowienie 7
// 3. com.sklepik DEBUG
// INFO  OrderService - zamowienie 7
// 4. konsola w loggerze i w root
// INFO  OrderService - zamowienie 7
// INFO  OrderService - zamowienie 7
// 5. INF zamiast INFO
// DEBUG OrderService - szczegol
// INFO  OrderService - zamowienie 7
// 6. zly ref
//    uwaga Logbacka: Appender named [C] not referenced. Skipping further processing.
//    uwaga Logbacka: No appenders present in context [default] for logger [com.sklep.OrderService].` },
  { po: 9, h: 'Mały program od początku do końca: logi sklepu z rotacją, audytem i plikiem błędów', t: 'Cztery skrzynki, każda do czegoś innego:\n\n- **konsola**: tylko WARN i ERROR, żeby od razu było widać kłopoty,\n- **`app.log`**: pełna historia, z rotacją co 2 KB (na serwerze byłoby 100 MB),\n- **`errors.log`**: same błędy, do porannego przeglądu,\n- **`audit.log`**: kto zmienił cenę, i tylko tam.\n\nZwróć uwagę na trzy miejsca w XML:\n\n1. **Filtr** w konsoli i w `errors.log`. Root ma INFO, a skrzynki biorą z tego część.\n2. **`additivity="false"`** przy `AUDYT`. Bez tego audyt trafiłby też do `app.log`.\n3. **Drugi appender plikowy różni się tylko nazwą**, więc XML jest długi, ale nudny. To dobrze.\n\nNa serwerze dopisz jeszcze `maxHistory` i `totalSizeCap`. Tutaj ich nie ma celowo: program tworzy archiwa co kilka milisekund, a sprzątanie działa w tle i przy takim tempie potrafi usunąć także świeży plik. Przy zwykłym tempie pisania wszystkie pliki zostały na miejscu.\n\nProgram na końcu sam sprawdza, co trafiło gdzie.', k: `${IMP}

${LOAD}

static long count(Path file, String text) throws IOException {
    return Files.readAllLines(file).stream().filter(line -> line.contains(text)).count();
}

Path folder = Files.createTempDirectory("sklep");
load("""
    <configuration>
        <appender name="CONSOLE" class="ch.qos.logback.core.ConsoleAppender">
            <filter class="ch.qos.logback.classic.filter.ThresholdFilter"><level>WARN</level></filter>
            <encoder><pattern>%-5level %logger{0} - %msg%n%nopex</pattern></encoder>
        </appender>
        <appender name="FILE" class="ch.qos.logback.core.rolling.RollingFileAppender">
            <file>FOLDER/app.log</file>
            <rollingPolicy class="ch.qos.logback.core.rolling.SizeAndTimeBasedRollingPolicy">
                <fileNamePattern>FOLDER/app.%d{yyyy-MM-dd}.%i.log</fileNamePattern>
                <maxFileSize>2KB</maxFileSize>
            </rollingPolicy>
            <encoder><pattern>%d{yyyy-MM-dd HH:mm:ss.SSS} [%thread] %-5level %logger{36} - %msg%n</pattern></encoder>
        </appender>
        <appender name="ERRORS" class="ch.qos.logback.core.FileAppender">
            <file>FOLDER/errors.log</file>
            <filter class="ch.qos.logback.classic.filter.ThresholdFilter"><level>ERROR</level></filter>
            <encoder><pattern>%d{HH:mm:ss} %logger{0} - %msg%n%ex{3}</pattern></encoder>
        </appender>
        <appender name="AUDIT" class="ch.qos.logback.core.FileAppender">
            <file>FOLDER/audit.log</file>
            <encoder><pattern>%msg%n</pattern></encoder>
        </appender>

        <logger name="AUDYT" level="INFO" additivity="false"><appender-ref ref="AUDIT"/></logger>
        <logger name="org.hibernate" level="WARN"/>
        <root level="INFO">
            <appender-ref ref="CONSOLE"/>
            <appender-ref ref="FILE"/>
            <appender-ref ref="ERRORS"/>
        </root>
    </configuration>
    """.replace("FOLDER", folder.toString()));

Logger orders = LoggerFactory.getLogger("com.sklep.OrderService");
Logger payments = LoggerFactory.getLogger("com.sklep.PaymentService");
Logger audit = LoggerFactory.getLogger("AUDYT");

for (int id = 1; id <= 60; id++) orders.info("zamowienie {} przyjete", id);
LoggerFactory.getLogger("org.hibernate.SQL").info("select * from orders");      // uciszone
payments.warn("bank odpowiedzial po {} s", 4);
payments.error("zamowienie {} nieoplacone", 61, new IllegalStateException("bank nie odpowiada"));
audit.info("ola: cena kubka 20 -> 18");

System.out.println();
List<Path> appFiles;
try (Stream<Path> files = Files.list(folder)) {
    appFiles = files.filter(f -> f.getFileName().toString().startsWith("app")).sorted().toList();
}
long accepted = 0, auditInApp = 0;
for (Path file : appFiles) {
    accepted += count(file, "przyjete");
    auditInApp += count(file, "kubka");
}
System.out.println("rotacja zadzialala: " + (appFiles.size() > 2) + ", zamowien we wszystkich plikach: " + accepted);
System.out.println("errors.log: " + count(folder.resolve("errors.log"), "nieoplacone") + " blad, jest slad stosu: "
        + (count(folder.resolve("errors.log"), "IllegalStateException") == 1));
System.out.println("audit.log: " + Files.readString(folder.resolve("audit.log")).strip() + ", w app.log: " + auditInApp);

context().stop();                                                // zamyka pliki, dopiero teraz mozna je usunac
try (Stream<Path> files = Files.list(folder)) { for (Path file : files.toList()) Files.delete(file); }
Files.delete(folder);
// Wynik:
// WARN  PaymentService - bank odpowiedzial po 4 s
// ERROR PaymentService - zamowienie 61 nieoplacone
//
// rotacja zadzialala: true, zamowien we wszystkich plikach: 60
// errors.log: 1 blad, jest slad stosu: true
// audit.log: ola: cena kubka 20 -> 18, w app.log: 0` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Plik z logami jest pusty albo go nie ma.** Brak `appender-ref`, literówka w `ref`, brak `%i` lub brak prawa zapisu.\n- **Nagle mnóstwo wpisów z bibliotek.** Literówka w poziomie albo root na DEBUG.\n- **Każdy wpis jest dwa razy.** Ten sam appender w `<logger>` i w `<root>`.\n- **Wszystko w jednym wierszu.** Brakuje `%n`.\n- **W logu jest `%PARSER_ERROR`.** Nieznane słowo we wzorcu.\n- **Katalog `LOG_DIR_IS_UNDEFINED`.** Brak zmiennej i wartości po `:-`.\n- **DEBUG dla pakietu nie działa.** Zła nazwa pakietu albo filtr w appenderze.\n- **Zmiany w `logback.xml` nic nie dają.** Działa inny plik: `logback-test.xml` lub `logback-spring.xml`.\n- **Archiwum z wczoraj pojawia się dopiero rano.** Rotację uruchamia wpis, a nie zegar.\n- **Dysk pełny mimo rotacji.** Brakuje `maxHistory` lub `totalSizeCap`.\n- **Windows nie pozwala usunąć pliku.** Logback wciąż go trzyma.\n\nGdy nie wiesz, od czego zacząć, ustaw `<configuration debug="true">` i przeczytaj, co Logback wypisze przy starcie.' },
];
