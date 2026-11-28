import java.net.URI;
import java.net.http.*;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

/** Generator obciążenia: java LoadGen.java URL N RÓWNOLEGLE → JSON z czasem całości, przepustowością, p50/p99 i błędami. */
public class LoadGen {
    public static void main(String[] a) throws Exception {
        String url = a[0]; int n = Integer.parseInt(a[1]), par = Integer.parseInt(a[2]);
        HttpClient http = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).connectTimeout(Duration.ofSeconds(5)).build();
        Semaphore sem = new Semaphore(par);
        List<Long> lat = Collections.synchronizedList(new ArrayList<>());
        AtomicInteger err = new AtomicInteger();
        long t0 = System.nanoTime();
        try (var ex = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < n; i++) {
                sem.acquire();
                ex.submit(() -> {
                    long s = System.nanoTime();
                    try {
                        var r = http.send(HttpRequest.newBuilder(URI.create(url)).timeout(Duration.ofSeconds(60)).build(), HttpResponse.BodyHandlers.discarding());
                        if (r.statusCode() != 200) err.incrementAndGet();
                    } catch (Exception e) { err.incrementAndGet(); }
                    finally { lat.add((System.nanoTime() - s) / 1_000_000); sem.release(); }
                });
            }
        }
        long total = (System.nanoTime() - t0) / 1_000_000;
        List<Long> s = new ArrayList<>(lat); Collections.sort(s);
        System.out.printf("{\"n\":%d,\"total_ms\":%d,\"rps\":%d,\"p50\":%d,\"p99\":%d,\"errors\":%d}%n", n, total, n * 1000L / Math.max(1, total),
                s.get(s.size() / 2), s.get(s.size() * 99 / 100), err.get());
        System.exit(0);
    }
}
