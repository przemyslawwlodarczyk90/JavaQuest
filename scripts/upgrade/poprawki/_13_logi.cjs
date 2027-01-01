// Klocki lekcji o logach (13/15-17). logger(wzorzec, prog) ustawia Logback programowo, zeby wynik quizu nie zalezal od godziny.
const { P, wc } = require('./_13_wspolne.cjs');
const PAK = {
  'org.slf4j': 'Logger LoggerFactory MDC Marker MarkerFactory',
  'ch.qos.logback.classic': 'Level LoggerContext',
  'ch.qos.logback.classic.encoder': 'PatternLayoutEncoder',
  'ch.qos.logback.classic.joran': 'JoranConfigurator',
  'ch.qos.logback.classic.spi': 'ILoggingEvent',
  'ch.qos.logback.core': 'ConsoleAppender FileAppender',
  'ch.qos.logback.core.joran.spi': 'JoranException',
  'ch.qos.logback.core.read': 'ListAppender',
  'java.nio.file': 'Files NoSuchFileException Path StandardCopyOption',
  'java.util.concurrent': 'Callable CompletableFuture ConcurrentHashMap CountDownLatch Executor ExecutorService Executors Future ThreadLocalRandom TimeUnit',
};
const LOGGER = `static Logger logger(String pattern, String level) {
    LoggerContext context = (LoggerContext) LoggerFactory.getILoggerFactory();
    context.reset();
    PatternLayoutEncoder encoder = new PatternLayoutEncoder();
    encoder.setContext(context);
    encoder.setPattern(pattern);
    encoder.start();
    ConsoleAppender<ILoggingEvent> console = new ConsoleAppender<>();
    console.setContext(context);
    console.setEncoder(encoder);
    console.start();
    context.getLogger("ROOT").addAppender(console);
    context.getLogger("ROOT").setLevel(Level.toLevel(level));
    return LoggerFactory.getLogger("Sklep");
}
static String xml(String pattern, String levels) {
    return "<configuration><statusListener class='ch.qos.logback.core.status.NopStatusListener'/><appender name='C' class='ch.qos.logback.core.ConsoleAppender'><encoder><pattern>" + pattern
            + "</pattern></encoder></appender>" + levels + "</configuration>";
}
static void load(String xml) throws Exception {
    LoggerContext context = (LoggerContext) LoggerFactory.getILoggerFactory();
    context.reset();
    JoranConfigurator configurator = new JoranConfigurator();
    configurator.setContext(context);
    configurator.doConfigure(new ByteArrayInputStream(xml.getBytes(StandardCharsets.UTF_8)));
}`;
const IMPORTY = Object.entries({ ...PAK, 'java.io': 'ByteArrayInputStream IOException', 'java.nio.charset': 'StandardCharsets' }).flatMap(([p, n]) => n.split(' ').map(x => `import ${p}.${x};`)).join('\n');
const PROG = (poziom, wzor = '%level %msg%n%nopex') => ({ przed: `Logger log = logger("${wzor}", "${poziom}");` });
const Z = (b, o = {}) => P(b, { ex: 'Exception', ...o, pak: { ...PAK, ...o.pak } });
module.exports = { PAK, LOGGER, IMPORTY, PROG, Z, wc };
// zadania z konfiguracja XML: load(xml), finish(katalog) zatrzymuje Logback, zeby zwolnic pliki, i sprzata
const LOAD = `static LoggerContext context() {
    return (LoggerContext) LoggerFactory.getILoggerFactory();
}

static void load(String xml) throws JoranException { // to samo Logback robi sam z plikiem logback.xml
    context().reset();
    JoranConfigurator configurator = new JoranConfigurator();
    configurator.setContext(context());
    configurator.doConfigure(new ByteArrayInputStream(xml.getBytes(StandardCharsets.UTF_8)));
}`;
const FINISH = `static void finish(Path folder) throws IOException {
    context().stop(); // zamyka pliki, bez tego Windows nie pozwoli ich usunąć
    try (Stream<Path> files = Files.list(folder)) {
        for (Path file : files.toList()) Files.delete(file);
    }
    Files.delete(folder);
}`;
const KONSOLA = (wzor) => `<appender name="CONSOLE" class="ch.qos.logback.core.ConsoleAppender">\n    <encoder><pattern>${wzor}</pattern></encoder>\n</appender>`;
const PLIK = (wzor, nazwa = 'app.log', wiecej = '') => `<appender name="${nazwa === 'app.log' ? 'FILE' : nazwa.replace(/\W.*/, '').toUpperCase()}" class="ch.qos.logback.core.FileAppender">\n    <file>FOLDER/${nazwa}</file>\n${wiecej}    <encoder><pattern>${wzor}</pattern></encoder>\n</appender>`;
const ROTACJA = (polityka, srodek, wzor = '%msg%n') => `<appender name="FILE" class="ch.qos.logback.core.rolling.RollingFileAppender">\n    <file>FOLDER/app.log</file>\n    <rollingPolicy class="ch.qos.logback.core.rolling.${polityka}">\n${wc(srodek, 8)}\n    </rollingPolicy>\n    <encoder><pattern>${wzor}</pattern></encoder>\n</appender>`;
const ROOT = (poziom, ...ref) => `<root level="${poziom}">\n${ref.map((r) => `    <appender-ref ref="${r}"/>`).join('\n')}\n</root>`;
const XML = (...czesci) => `"""\n${wc(`<configuration>\n${wc(czesci.join('\n'))}\n</configuration>`, 4)}\n    """`;
const X = (wzor, poziomy, nazwa = 'com.sklep.OrderService') => ({ przed: `load(xml("${wzor}", "${poziomy}"));\nLogger log = LoggerFactory.getLogger("${nazwa}");` });
Object.assign(module.exports, { LOAD, FINISH, KONSOLA, PLIK, ROTACJA, ROOT, XML, X });
