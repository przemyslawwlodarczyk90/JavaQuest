// Wspolne klocki rozdzialu 13 (biblioteki): cale pliki Main.java z automatycznymi importami; pytania z sp.lib sprawdza lib_spr.cjs
const { Q } = require('./_08_wspolne.cjs');
const wc = (t, n = 4) => t.split('\n').map(l => l && ' '.repeat(n) + l).join('\n');
const PAKIETY = {
  'java.util': 'ArrayList Arrays Collection Collections Comparator Date HashMap HashSet Iterator LinkedHashMap LinkedHashSet List Locale Map NoSuchElementException Objects Optional Properties Set TreeMap TreeSet UUID',
  'java.util.stream': 'Collectors IntStream Stream',
  'java.util.function': 'BiFunction Consumer Function Predicate Supplier UnaryOperator',
  'java.util.concurrent': 'Callable CompletableFuture ConcurrentHashMap CountDownLatch Executor ExecutorService Executors TimeUnit',
  'java.util.concurrent.atomic': 'AtomicInteger AtomicLong',
  'java.util.jar': 'JarEntry JarFile',
  'java.lang.module': 'ModuleDescriptor',
  'java.math': 'BigDecimal RoundingMode',
  'java.io': 'BufferedReader ByteArrayInputStream ByteArrayOutputStream File IOException InputStream OutputStream Reader StringReader StringWriter UncheckedIOException',
  'java.nio.file': 'Files NoSuchFileException Path',
  'java.nio.charset': 'StandardCharsets',
  'java.net': 'URI URL',
  'java.security': 'MessageDigest NoSuchAlgorithmException',
  'java.time': 'Duration Instant LocalDate LocalDateTime Period',
  'org.apache.commons.lang3': 'StringUtils',
};
const importy = (kod, wiecej = {}) => {
  const czysty = kod.replace(/"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|\/\/.*$/gm, ''), wlasne = new Set([...czysty.matchAll(/\b(?:class|record|interface|enum) (\w+)/g)].map(x => x[1]));
  return Object.entries({ ...PAKIETY, ...wiecej }).flatMap(([p, n]) => n.split(' ').filter(x => !wlasne.has(x) && new RegExp(`(?<![\\w.])${x}\\b`).test(czysty)).map(x => `import ${p}.${x};`)).sort().join('\n');
};
// P(tresc main, { typy: rekordy i klasy przed Main, klocki: metody w Main, ex: wyjatek, pak: dodatkowe pakiety })
const P = (body, o = {}) => {
  const kod = `${o.typy ? o.typy + '\n\n' : ''}public class Main {\n${o.klocki ? wc(o.klocki) + '\n\n' : ''}    public static void main(String[] args)${o.ex ? ' throws ' + o.ex : ''} {\n${wc(body, 8)}\n    }\n}`;
  const i = importy(kod, o.pak); return i ? `${i}\n\n${kod}` : kod;
};
// LQ(litera, pytanie, opcje, wyjasnienie, kod, sp): kod jest uruchamiany, a wypisany tekst = poprawna opcja albo sp.ocz
const LQ = (l, q, o, w, kod, sp = {}) => Q(l, q, o, w, kod, { lib: 1, ...sp });
module.exports = { Q, LQ, P, importy, wc };
