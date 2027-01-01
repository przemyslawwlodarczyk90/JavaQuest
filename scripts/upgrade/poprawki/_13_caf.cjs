// Klocki lekcji o Caffeine (13/27-28), wersja 3.1.8. Czas udaje AtomicLong podany jako ticker, wiec wyniki sa stale.
const { P, wc } = require('./_13_wspolne.cjs');
const PAK = {
  'com.github.benmanes.caffeine.cache': 'AsyncLoadingCache Cache CacheLoader CacheStats Caffeine LoadingCache RemovalCause Ticker',
  'com.github.benmanes.caffeine.cache.stats': 'CacheStats',
  'java.math': 'BigDecimal',
  'java.time': 'Duration',
  'java.util': 'ArrayList Arrays Collections Comparator EnumMap HashMap LinkedHashMap List Locale Map NoSuchElementException Objects Optional Random Set TreeMap TreeSet',
  'java.util.concurrent': 'CompletableFuture CompletionException ConcurrentHashMap CopyOnWriteArrayList CountDownLatch ExecutorService Executors Future TimeUnit',
  'java.util.concurrent.atomic': 'AtomicInteger AtomicLong',
  'java.util.function': 'Function',
  'java.util.stream': 'Collectors IntStream',
};
PAK['com.github.benmanes.caffeine.cache'] = PAK['com.github.benmanes.caffeine.cache'].replace('CacheStats ', '');
const IMPORTY = 'import com.github.benmanes.caffeine.cache.*;\nimport java.time.*;\nimport java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;';
const Z = (b, o = {}) => P(b, { ...o, pak: { ...PAK, ...o.pak } });
const T = (...x) => x.join('\n\n');
const CZAS = 'AtomicLong nanos = new AtomicLong(); // udawany zegar\n'; // .ticker(nanos::get)
const MIJA = 'static void pass(AtomicLong nanos, long millis) { // "mija" czas, bez czekania\n    nanos.addAndGet(TimeUnit.MILLISECONDS.toNanos(millis));\n}';
module.exports = { PAK, IMPORTY, Z, T, CZAS, MIJA, wc };
