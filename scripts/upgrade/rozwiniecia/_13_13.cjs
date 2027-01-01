// 13/13: sekcje dodatkowe (programy uruchamiane przez hib.sh, wynik po "// Wynik:")
const IMPORTY = `import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import okhttp3.Call;
import okhttp3.Callback;
import okhttp3.Interceptor;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;
`;
const SERWER = `static void respond(HttpExchange exchange, int code, String body) throws IOException {
    byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
    exchange.sendResponseHeaders(code, bytes.length == 0 ? -1 : bytes.length);
    exchange.getResponseBody().write(bytes);
    exchange.close();
}
`;
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: kto i kiedy się odzywa?', t: 'Program wypisuje, co dzieje się w main, w callbacku i w interceptorach. Spróbuj najpierw przewidzieć wynik.\n\n1. **Wynik za wcześnie.** Serwer czeka 300 ms, więc zaraz po `enqueue` zmienna jest pusta. Po `await` już nie.\n2. **404 to odpowiedź.** Odzywa się `onResponse`.\n3. **Brak serwera i anulowanie.** Dwa razy `onFailure`, ale tylko w drugim przypadku `isCanceled()` daje `true`.\n4. **Kolejność interceptorów.** Wejście A, B, wyjście B, A.\n5. **Log przed i po ponawianiu.** Serwer potrzebuje trzech prób. Zewnętrzny log widzi jedno żądanie, wewnętrzny trzy.\n\nNa końcu zamykamy pulę wątków. Usuń tę linię i zmierz, ile program będzie się kończył.', k: `${IMPORTY}
${SERWER}
static String send(OkHttpClient client, String url, boolean cancel) throws Exception {
    BlockingQueue<String> result = new LinkedBlockingQueue<>();
    Call pending = client.newCall(new Request.Builder().url(url).build());
    pending.enqueue(new Callback() {
        public void onResponse(Call call, Response response) {
            try (response) { result.add("onResponse " + response.code()); }
        }
        public void onFailure(Call call, IOException e) {
            result.add("onFailure " + e.getClass().getSimpleName() + ", anulowane: " + call.isCanceled());
        }
    });
    if (cancel) pending.cancel();
    return result.poll(5, TimeUnit.SECONDS);
}

static Interceptor trace(String name) {
    return chain -> {
        System.out.print(name + " wchodzi, ");
        Response response = chain.proceed(chain.request());
        System.out.print(name + " wychodzi, ");
        return response;
    };
}

static Interceptor counter(AtomicInteger count) {
    return chain -> { count.incrementAndGet(); return chain.proceed(chain.request()); };
}

HttpServer server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);
server.setExecutor(Executors.newCachedThreadPool(Thread.ofPlatform().daemon().factory()));
AtomicInteger calls = new AtomicInteger();
server.createContext("/wolny", exchange -> {
    try { Thread.sleep(300); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    respond(exchange, 200, "gotowe");
});
server.createContext("/brak", exchange -> respond(exchange, 404, "nie ma"));
server.createContext("/kaprysny", exchange -> respond(exchange, calls.incrementAndGet() < 3 ? 503 : 200, "ok"));
server.start();
String base = "http://localhost:" + server.getAddress().getPort();
OkHttpClient client = new OkHttpClient();

String[] text = {null};
CountDownLatch latch = new CountDownLatch(1);
client.newCall(new Request.Builder().url(base + "/wolny").build()).enqueue(new Callback() {
    public void onResponse(Call call, Response response) throws IOException {
        try (response) { text[0] = response.body().string(); } finally { latch.countDown(); }
    }
    public void onFailure(Call call, IOException e) { latch.countDown(); }
});
System.out.print("1. od razu: " + text[0]);
latch.await(5, TimeUnit.SECONDS);
System.out.println(", po await: " + text[0]);

System.out.println("2. " + send(client, base + "/brak", false));
System.out.println("3. " + send(client, "http://localhost:1/", false));
System.out.println("   " + send(client, base + "/wolny", true));

System.out.print("4. ");
client.newBuilder().addInterceptor(trace("A")).addInterceptor(trace("B")).build()
        .newCall(new Request.Builder().url(base + "/brak").build()).execute().close();
System.out.println("koniec");

AtomicInteger outside = new AtomicInteger(), inside = new AtomicInteger();
Interceptor retry = chain -> {
    Response response = chain.proceed(chain.request());
    for (int attempt = 2; attempt <= 5 && response.code() == 503; attempt++) {
        response.close();
        response = chain.proceed(chain.request());
    }
    return response;
};
client.newBuilder().addInterceptor(counter(outside)).addInterceptor(retry).addInterceptor(counter(inside)).build()
        .newCall(new Request.Builder().url(base + "/kaprysny").build()).execute().close();
System.out.println("5. przed ponawianiem: " + outside + ", po ponawianiu: " + inside);

client.dispatcher().executorService().shutdown();
server.stop(0);
// Wynik:
// 1. od razu: null, po await: gotowe
// 2. onResponse 404
// 3. onFailure ConnectException, anulowane: false
//    onFailure IOException, anulowane: true
// 4. A wchodzi, B wchodzi, B wychodzi, A wychodzi, koniec
// 5. przed ponawianiem: 1, po ponawianiu: 3` },
  { po: 9, h: 'Mały program od początku do końca: strona z trzech źródeł', t: 'Strona produktu potrzebuje ceny, opinii i dostawy. Każde źródło odpowiada po 200 ms, a jedno właśnie nie działa.\n\n1. **Autoryzacja w interceptorze.** Żadna metoda klienta nie wspomina o tokenie. Serwer bez niego odpowiada 401.\n2. **Ponawianie tylko dla GET i 503.** Przerwa rośnie, a liczba prób ma limit.\n3. **Log na zewnątrz.** Zapisuje metodę, ścieżkę i końcowy kod, nigdy nagłówków.\n4. **`fetch` zamienia callback na `CompletableFuture`.** Kod inny niż 2xx też kończy się błędem, więc nikt nie weźmie treści awarii za dane.\n5. **Wszystkie trzy naraz.** Najpierw wysyłamy, potem czekamy. Całość trwa wyraźnie krócej niż 600 ms.\n6. **Plan awaryjny.** Brak opinii nie psuje strony: `exceptionally` wstawia tekst zastępczy.\n\nCena nie ma wartości zastępczej. Lepiej nie pokazać strony niż pokazać złą cenę.', k: `${IMPORTY}
record Page(String price, String reviews, String delivery) { }

class Api {
    final Queue<String> journal = new ConcurrentLinkedQueue<>();
    private final String base;
    private final OkHttpClient client;

    Api(String base, String token) {
        this.base = base;
        this.client = new OkHttpClient.Builder()
                .callTimeout(Duration.ofSeconds(3))
                .addInterceptor(this::log)
                .addInterceptor(this::retry)
                .addInterceptor(chain -> chain.proceed(chain.request().newBuilder().header("Authorization", "Bearer " + token).build()))
                .build();
    }

    private Response log(Interceptor.Chain chain) throws IOException {
        Response response = chain.proceed(chain.request());
        journal.add(chain.request().method() + " " + chain.request().url().encodedPath() + " " + response.code());
        return response;
    }

    private Response retry(Interceptor.Chain chain) throws IOException {
        Response response = chain.proceed(chain.request());
        for (int attempt = 2; attempt <= 3 && response.code() == 503 && chain.request().method().equals("GET"); attempt++) {
            response.close();
            try { Thread.sleep(20L * attempt); } catch (InterruptedException e) { throw new IOException("przerwano", e); }
            response = chain.proceed(chain.request());
        }
        return response;
    }

    private CompletableFuture<String> fetch(String path) {
        CompletableFuture<String> result = new CompletableFuture<>();
        client.newCall(new Request.Builder().url(base + path).build()).enqueue(new Callback() {
            public void onResponse(Call call, Response response) {
                try (response) {
                    if (response.isSuccessful()) result.complete(response.body().string());
                    else result.completeExceptionally(new IOException(path + ": kod " + response.code()));
                } catch (IOException e) {
                    result.completeExceptionally(e);
                }
            }
            public void onFailure(Call call, IOException e) { result.completeExceptionally(e); }
        });
        return result;
    }

    Page page(int id) {
        CompletableFuture<String> price = fetch("/cena/" + id);               // wszystkie trzy ruszaja naraz
        CompletableFuture<String> reviews = fetch("/opinie/" + id).exceptionally(e -> "opinie chwilowo niedostepne");
        CompletableFuture<String> delivery = fetch("/dostawa/" + id).exceptionally(e -> "do 7 dni");
        return new Page(price.join(), reviews.join(), delivery.join());
    }

    void close() { client.dispatcher().executorService().shutdown(); }
}

${SERWER}
HttpServer server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);
server.setExecutor(Executors.newCachedThreadPool(Thread.ofPlatform().daemon().factory()));
AtomicInteger deliveryCalls = new AtomicInteger();
server.createContext("/", exchange -> {
    try { Thread.sleep(200); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    String path = exchange.getRequestURI().getPath();
    if (!"Bearer tajny".equals(exchange.getRequestHeaders().getFirst("Authorization"))) respond(exchange, 401, "");
    else if (path.equals("/cena/1")) respond(exchange, 200, "20 zl");
    else if (path.startsWith("/dostawa")) respond(exchange, deliveryCalls.incrementAndGet() == 1 ? 503 : 200, "jutro");
    else respond(exchange, path.startsWith("/opinie") ? 500 : 404, "blad");
});
server.start();
String base = "http://localhost:" + server.getAddress().getPort();

Api api = new Api(base, "tajny");
long start = System.nanoTime();
System.out.println(api.page(1));
long millis = (System.nanoTime() - start) / 1_000_000;
System.out.println("szybciej niz po kolei (800 ms): " + (millis < 800));
System.out.println("dziennik: " + api.journal.stream().sorted().toList());
System.out.println("prob dostawy: " + deliveryCalls);
try {
    api.page(2);
} catch (CompletionException e) {
    System.out.println("nie ma strony: " + e.getCause().getMessage());
}
Api stranger = new Api(base, "zly");
try {
    stranger.page(1);
} catch (CompletionException e) {
    System.out.println("zly token: " + e.getCause().getMessage());
}
api.close();
stranger.close();
server.stop(0);
// Wynik:
// Page[price=20 zl, reviews=opinie chwilowo niedostepne, delivery=jutro]
// szybciej niz po kolei (800 ms): true
// dziennik: [GET /cena/1 200, GET /dostawa/1 200, GET /opinie/1 500]
// prob dostawy: 2
// nie ma strony: /cena/2: kod 404
// zly token: /cena/1: kod 401` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Wypisuje się `null`, a dane „przecież przyszły”.** Czytasz wynik zaraz po `enqueue`. Poczekaj albo przenieś kod do callbacku.\n- **Program zrobił swoje, ale kończy się po minucie.** Zamknij pulę: `client.dispatcher().executorService().shutdown()`.\n- **Program wisi bez końca.** `countDown()` nie wykonał się przy błędzie. Daj go do `finally` i do `onFailure`, a `await` z limitem.\n- **Awaria znika bez śladu.** Puste `onFailure` albo wyjątek rzucony w `onResponse`.\n- **„closed” po włączeniu logów.** Interceptor przeczytał treść przez `string()`. Użyj `peekBody`.\n- **„previous response is still open”.** Ponawianie bez `response.close()`.\n- **Serwer nie widzi tokenu.** Do `proceed` trafiło stare żądanie zamiast nowego.\n- **„must call proceed() exactly once”.** Ponawianie lub własna odpowiedź w `addNetworkInterceptor`. Przenieś do `addInterceptor`.\n- **`StackOverflowError` przy odświeżaniu tokenu.** Interceptor pobiera token tym samym klientem.\n- **Sto pobrań idzie po pięć.** Domyślny limit na serwer. Zobacz `setMaxRequestsPerHost`.' },
];
