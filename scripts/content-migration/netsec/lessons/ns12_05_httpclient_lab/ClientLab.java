import java.io.IOException;
import java.net.*;
import java.net.http.*;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;
import java.util.stream.*;

/**
 * Lab 12/05: java.net.http.HttpClient (JDK 25) przeciw WireMock 3 (http://wm:8080) z opóźnieniami i usterkami.
 * Wypisuje jeden obiekt JSON.
 */
public class ClientLab {
    static final Map<String, Object> OUT = new LinkedHashMap<>();
    static final String WM = "http://wm:8080";

    public static void main(String[] a) throws Exception {
        HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(1)).version(HttpClient.Version.HTTP_1_1).build();
        // 1. connect timeout do adresu bez odpowiedzi
        OUT.put("connect_timeout", call(http, req("http://10.255.255.1/x", 5000)));
        // 2. connection refused
        OUT.put("refused", call(http, req("http://wm:9/x", 5000)));
        // 3. timeout żądania: odpowiedź po 3 s, timeout 1 s
        OUT.put("request_timeout", call(http, req(WM + "/slow", 1000)));
        // 4. timeout nie obejmuje czytania ciała: nagłówki szybko, ciało sączone przez 4 s
        OUT.put("dribble_timeout_1s", call(http, req(WM + "/dribble", 1000)));
        // 4b. deadline na całą operację: sendAsync + orTimeout
        long t0 = System.nanoTime();
        try {
            http.sendAsync(req(WM + "/dribble", 1000), HttpResponse.BodyHandlers.ofString()).orTimeout(1500, TimeUnit.MILLISECONDS).join();
            OUT.put("dribble_deadline", "200 po " + ms(t0) + " ms");
        } catch (CompletionException e) {
            OUT.put("dribble_deadline", e.getCause().getClass().getSimpleName() + " po " + ms(t0) + " ms");
        }
        // 5. 5xx nie jest wyjątkiem
        OUT.put("status_503", call(http, req(WM + "/unavailable", 2000)));
        // 6. zerwane połączenie i pusta odpowiedź
        OUT.put("fault_reset", call(http, req(WM + "/reset", 2000)));
        OUT.put("fault_empty", call(http, req(WM + "/empty", 2000)));
        // 7. przekierowania: domyślnie NEVER
        OUT.put("redirect_default", call(http, req(WM + "/old", 2000)));
        HttpClient follow = HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NORMAL).connectTimeout(Duration.ofSeconds(1)).build();
        OUT.put("redirect_normal", call(follow, req(WM + "/old", 2000)));
        // 8. send sekwencyjnie vs sendAsync równolegle: 20 × odpowiedź po 300 ms
        t0 = System.nanoTime();
        for (int i = 0; i < 20; i++) http.send(req(WM + "/item", 3000), HttpResponse.BodyHandlers.discarding());
        OUT.put("sequential_20_ms", ms(t0));
        t0 = System.nanoTime();
        List<CompletableFuture<HttpResponse<Void>>> fs = IntStream.range(0, 20)
                .mapToObj(i -> http.sendAsync(req(WM + "/item", 3000), HttpResponse.BodyHandlers.discarding())).toList();
        CompletableFuture.allOf(fs.toArray(CompletableFuture[]::new)).join();
        OUT.put("async_20_ms", ms(t0));
        OUT.put("async_codes", fs.stream().map(f -> f.join().statusCode()).distinct().map(String::valueOf).collect(Collectors.joining(",")));
        // 9. wersja protokołu przy żądaniu HTTP/2 do http:// (upgrade h2c)
        HttpClient h2 = HttpClient.newBuilder().version(HttpClient.Version.HTTP_2).build();
        HttpResponse<String> r2 = h2.send(req(WM + "/item", 3000), HttpResponse.BodyHandlers.ofString());
        OUT.put("h2_requested_version", r2.version().toString());
        // 10. limit współbieżności przez semafor: 20 żądań, maks. 5 naraz
        Semaphore sem = new Semaphore(5);
        t0 = System.nanoTime();
        List<CompletableFuture<Integer>> lim = new ArrayList<>();
        ExecutorService vt = Executors.newVirtualThreadPerTaskExecutor();
        for (int i = 0; i < 20; i++) lim.add(CompletableFuture.supplyAsync(() -> {
            try { sem.acquire(); try { return http.send(req(WM + "/item", 3000), HttpResponse.BodyHandlers.discarding()).statusCode(); } finally { sem.release(); } }
            catch (Exception e) { return -1; }
        }, vt));
        CompletableFuture.allOf(lim.toArray(CompletableFuture[]::new)).join();
        OUT.put("semaphore5_20_ms", ms(t0));
        StringBuilder sb = new StringBuilder("{");
        OUT.forEach((k, v) -> sb.append(sb.length() > 1 ? "," : "").append('"').append(k).append("\":")
                .append(v instanceof Number ? v.toString() : '"' + v.toString().replace("\\", "\\\\").replace("\"", "'") + '"'));
        System.out.println(sb.append('}'));
        System.exit(0);
    }

    static HttpRequest req(String uri, long timeoutMs) {
        return HttpRequest.newBuilder(URI.create(uri)).timeout(Duration.ofMillis(timeoutMs)).GET().build();
    }

    static long ms(long t0) { return (System.nanoTime() - t0) / 1_000_000; }

    static String call(HttpClient c, HttpRequest r) {
        long t0 = System.nanoTime();
        try {
            HttpResponse<String> resp = c.send(r, HttpResponse.BodyHandlers.ofString());
            String loc = resp.headers().firstValue("location").map(l -> " location=" + l).orElse("");
            return resp.statusCode() + " po " + ms(t0) + " ms, body=" + resp.body().length() + " B" + loc;
        } catch (IOException | InterruptedException e) {
            String m = e.getMessage() == null ? "" : ": " + e.getMessage();
            return e.getClass().getSimpleName() + m + " po " + ms(t0) + " ms";
        }
    }
}
