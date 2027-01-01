// Wspolne klocki lekcji 13/12-14: maly serwer HTTP z samej Javy i importy OkHttp
const { P: P0, wc } = require('./_13_wspolne.cjs');
const PAK = {
  'java.util': 'ArrayList Arrays Collection Collections Comparator Date Deque HashMap HashSet Iterator LinkedHashMap LinkedHashSet List Locale Map NoSuchElementException Objects Optional Properties Queue Set TreeMap TreeSet UUID',
  'java.util.concurrent.atomic': 'AtomicBoolean AtomicInteger AtomicLong AtomicReference',
  okhttp3: 'Call Callback ConnectionPool FormBody Headers HttpUrl Interceptor MediaType MultipartBody OkHttpClient Request RequestBody Response ResponseBody',
  'okhttp3.mockwebserver': 'Dispatcher MockResponse MockWebServer RecordedRequest SocketPolicy',
  okio: 'Buffer BufferedSink BufferedSource Okio',
  'com.sun.net.httpserver': 'HttpExchange HttpServer',
  'java.net': 'ConnectException InetSocketAddress SocketTimeoutException URI URL UnknownHostException',
  'java.util.concurrent': 'Callable CompletableFuture ConcurrentHashMap CopyOnWriteArrayList CountDownLatch ExecutionException Executor ExecutorService Executors Semaphore TimeUnit',
};
// serwer do zadan: odpowiada na dowolnym wolnym porcie
const SERWER = `// mały serwer do ćwiczeń, na dowolnym wolnym porcie
static HttpServer start() throws IOException {
    HttpServer server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);
    server.start();
    return server;
}

static void respond(HttpExchange exchange, int code, String body) throws IOException {
    byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
    exchange.sendResponseHeaders(code, bytes.length == 0 ? -1 : bytes.length); // -1: brak treści
    exchange.getResponseBody().write(bytes);
    exchange.close();
}

static String url(HttpServer server, String path) {
    return "http://localhost:" + server.getAddress().getPort() + path;
}`;
const P = (body, o = {}) => P0(body, { ex: 'Exception', ...o, klocki: [SERWER, o.klocki].filter(Boolean).join('\n\n'), pak: PAK });
const S = (body, o = {}) => P0(body, { ex: 'Exception', ...o, pak: PAK }); // bez serwera
// zadanie z serwerem: trasy, potem tresc, na koncu stop
const Z = (trasy, body, o = {}) => P(`HttpServer server = start();\n${trasy}\n\n${body}\nserver.stop(0);`, o);
// serwer do quizu: kazde wywolanie serwis() uruchamia nowy i zwraca jego adres
const QUIZ = `static void respond(com.sun.net.httpserver.HttpExchange e,int c,String b)throws IOException{byte[] x=b.getBytes(StandardCharsets.UTF_8);e.sendResponseHeaders(c,x.length==0?-1:x.length);e.getResponseBody().write(x);e.close();}
static String serwis(){try{var s=com.sun.net.httpserver.HttpServer.create(new java.net.InetSocketAddress("localhost",0),0);s.setExecutor(java.util.concurrent.Executors.newCachedThreadPool());int[] n={0};
s.createContext("/ping",e->respond(e,200,"pong"));s.createContext("/brak",e->respond(e,404,"nie ma"));s.createContext("/awaria",e->respond(e,500,"awaria"));s.createContext("/pusty",e->respond(e,204,""));
s.createContext("/licznik",e->{n[0]++;respond(e,200,""+n[0]);});s.createContext("/kaprysny",e->{n[0]++;respond(e,n[0]<3?503:200,"proba "+n[0]);});
s.createContext("/naglowek",e->respond(e,200,String.valueOf(e.getRequestHeaders().get("X-Kurs"))));s.createContext("/metoda",e->respond(e,200,e.getRequestMethod()+" "+new String(e.getRequestBody().readAllBytes(),StandardCharsets.UTF_8)));
s.createContext("/szukaj",e->respond(e,200,String.valueOf(e.getRequestURI().getRawQuery())));s.createContext("/stary",e->{e.getResponseHeaders().add("Location","/ping");respond(e,302,"");});
s.createContext("/wolny",e->{try{Thread.sleep(1500);}catch(Exception x){}respond(e,200,"wolny");});s.createContext("/dwa",e->{e.getResponseHeaders().add("X-Tag","a");e.getResponseHeaders().add("X-Tag","b");respond(e,200,"ok");});
s.start();return "http://localhost:"+s.getAddress().getPort();}catch(IOException e){throw new UncheckedIOException(e);}}`;
const TRY = (b, t, o = 'e.getMessage()') => `try {\n${wc(b)}\n} catch (${t} e) {\n    System.out.println(${o});\n}`;
const IMPORTY = 'import okhttp3.*;\nimport okhttp3.mockwebserver.*;\nimport okio.Buffer;\nimport okio.BufferedSink;\nimport okio.BufferedSource;\nimport okio.GzipSink;\nimport okio.Okio;\nimport java.net.*;\nimport java.util.concurrent.*;';
module.exports = { P, S, Z, SERWER, QUIZ, TRY, PAK, IMPORTY, wc };
