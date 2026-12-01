import java.net.URI;
import java.net.http.*;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;

/**
 * Generator obciążenia w otwartej pętli (stałe tempo niezależnie od odpowiedzi — jak prawdziwi użytkownicy):
 * java OpenLoad.java URL_API URL_PING RPS SEKUNDY TIMEOUT_KLIENTA_MS [URL_ADMIN_C SEK_SPOWOLNIENIA SEK_NAPRAWY]
 * Co sekundę: wysłane, 200, inne kody, timeouty klienta, p99 udanych, czas /ping. Wypisuje JSON (sekundy od startu).
 */
public class OpenLoad {
    record R(long sec, int code, long ms) { }

    static void post(HttpClient http, String url) {
        try { http.send(HttpRequest.newBuilder(URI.create(url)).POST(HttpRequest.BodyPublishers.noBody()).build(), HttpResponse.BodyHandlers.discarding()); }
        catch (Exception e) { System.err.println("chaos: " + e); }
    }

    public static void main(String[] a) throws Exception {
        String api = a[0], ping = a[1];
        int rps = Integer.parseInt(a[2]), secs = Integer.parseInt(a[3]); long tmo = Long.parseLong(a[4]);
        HttpClient http = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).connectTimeout(Duration.ofSeconds(2)).build();
        List<R> results = Collections.synchronizedList(new ArrayList<>());
        Map<Long, Long> pings = new ConcurrentSkipListMap<>();
        Set<String> sampleTraces = ConcurrentHashMap.newKeySet();
        long t0 = System.nanoTime();
        ScheduledExecutorService sch = Executors.newScheduledThreadPool(2);
        ExecutorService vt = Executors.newVirtualThreadPerTaskExecutor();
        long periodUs = 1_000_000L / rps;
        sch.scheduleAtFixedRate(() -> vt.submit(() -> {
            long s = System.nanoTime(); long sec = (s - t0) / 1_000_000_000L;
            try {
                var r = http.send(HttpRequest.newBuilder(URI.create(api)).timeout(Duration.ofMillis(tmo)).build(), HttpResponse.BodyHandlers.ofString());
                results.add(new R(sec, r.statusCode(), (System.nanoTime() - s) / 1_000_000));
                if (sampleTraces.size() < 400) r.headers().firstValue("X-Trace-Id").ifPresent(t -> sampleTraces.add(sec + ":" + r.statusCode() + ":" + t));
            } catch (HttpTimeoutException e) { results.add(new R(sec, -1, tmo)); }
            catch (Exception e) { results.add(new R(sec, -2, (System.nanoTime() - s) / 1_000_000)); }
        }), 0, periodUs, TimeUnit.MICROSECONDS);
        sch.scheduleAtFixedRate(() -> vt.submit(() -> {
            long s = System.nanoTime(); long sec = (s - t0) / 1_000_000_000L;
            try { http.send(HttpRequest.newBuilder(URI.create(ping)).timeout(Duration.ofSeconds(2)).build(), HttpResponse.BodyHandlers.discarding());
                  pings.merge(sec, (System.nanoTime() - s) / 1_000_000, Math::max); }
            catch (Exception e) { pings.put(sec, 2000L); }
        }), 0, 500, TimeUnit.MILLISECONDS);
        if (a.length > 7) {                                               // awaria C zsynchronizowana z obciążeniem
            String admin = a[5]; long slowAt = Long.parseLong(a[6]), healAt = Long.parseLong(a[7]);
            sch.schedule(() -> post(http, admin + "?ms=3000"), slowAt, TimeUnit.SECONDS);
            sch.schedule(() -> post(http, admin + "?ms=50"), healAt, TimeUnit.SECONDS);
        }
        Thread.sleep(secs * 1000L);
        sch.shutdownNow();
        Thread.sleep(tmo + 500);
        Map<Long, List<R>> by = new TreeMap<>();
        synchronized (results) { for (R r : results) by.computeIfAbsent(r.sec, k -> new ArrayList<>()).add(r); }
        StringBuilder sb = new StringBuilder("{\"seconds\":[");
        boolean first = true;
        for (var e : by.entrySet()) {
            if (e.getKey() >= secs) continue;
            var l = e.getValue();
            long ok = l.stream().filter(r -> r.code == 200).count(), to = l.stream().filter(r -> r.code == -1).count();
            long other = l.size() - ok - to;
            List<Long> okl = l.stream().filter(r -> r.code == 200).map(R::ms).sorted().toList();
            long p99 = okl.isEmpty() ? -1 : okl.get(Math.min(okl.size() - 1, okl.size() * 99 / 100));
            sb.append(first ? "" : ",").append(String.format("{\"s\":%d,\"sent\":%d,\"ok\":%d,\"fail\":%d,\"timeout\":%d,\"p99\":%d,\"ping\":%d}",
                    e.getKey(), l.size(), ok, other, to, p99, pings.getOrDefault(e.getKey(), -1L)));
            first = false;
        }
        sb.append("],\"traces\":[");
        first = true;
        for (String t : sampleTraces) { sb.append(first ? "" : ",").append('"').append(t).append('"'); first = false; }
        System.out.println(sb.append("]}"));
        System.exit(0);
    }
}
