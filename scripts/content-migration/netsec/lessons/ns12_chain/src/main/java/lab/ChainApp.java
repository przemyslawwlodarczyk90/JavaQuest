package lab;

import io.github.resilience4j.bulkhead.Bulkhead;
import io.github.resilience4j.bulkhead.BulkheadConfig;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerConfig;
import java.net.http.HttpClient;
import java.time.Duration;
import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ThreadLocalRandom;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.atomic.DoubleAdder;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;

/**
 * Usługa łańcucha Boss Lab 12/13. SVC=A|B|C, NEXT=adres następnej usługi, MODE=naive|resilient.
 * naive:     brak budżetu, ten sam timeout 2 s na każdej warstwie, 3 próby na każdej warstwie bez backoffu.
 * resilient: budżet czasu z nagłówka X-Deadline-Ms (A: 1000 ms), timeout = reszta budżetu, wczesna rezygnacja,
 *            bulkhead 10, circuit breaker (błędy i wolne wywołania), retry tylko w A (2 próby, pełny jitter, budżet 10%),
 *            C kończy pracę po upływie deadline’u.
 * Każde wywołanie loguje span: trace, span, parent, usługa, status, czas (propagacja W3C traceparent).
 */
@SpringBootApplication
@RestController
public class ChainApp {
    static final Logger LOG = LoggerFactory.getLogger("span");
    static final String SVC = System.getenv().getOrDefault("SVC", "A");
    static final String NEXT = System.getenv().getOrDefault("NEXT", "");
    static final boolean RESILIENT = "resilient".equals(System.getenv().getOrDefault("MODE", "naive"));
    static volatile long delayMs = 50;

    final HttpClient http = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).connectTimeout(Duration.ofSeconds(1)).build();
    final CircuitBreaker cb = CircuitBreaker.of("next", CircuitBreakerConfig.custom()
            .slidingWindowType(CircuitBreakerConfig.SlidingWindowType.COUNT_BASED).slidingWindowSize(20).minimumNumberOfCalls(10)
            .failureRateThreshold(50).slowCallDurationThreshold(Duration.ofMillis(400)).slowCallRateThreshold(50)
            .waitDurationInOpenState(Duration.ofSeconds(2)).permittedNumberOfCallsInHalfOpenState(3)
            .automaticTransitionFromOpenToHalfOpenEnabled(true).build());
    final Bulkhead bulkhead = Bulkhead.of("next", BulkheadConfig.custom().maxConcurrentCalls(10).maxWaitDuration(Duration.ZERO).build());
    final Map<Long, AtomicLong> perSecond = new ConcurrentHashMap<>();
    final AtomicLong calls = new AtomicLong(), retries = new AtomicLong(), budgetDenied = new AtomicLong(), fastFail = new AtomicLong();
    final DoubleAdder retryTokens = new DoubleAdder();

    ChainApp() { retryTokens.add(5); }

    public static void main(String[] a) { SpringApplication.run(ChainApp.class, a); }

    @GetMapping("/ping") String ping() { return "pong"; }

    @PostMapping("/admin/delay") String delay(@RequestParam long ms) { delayMs = ms; return "delay=" + ms; }

    @GetMapping("/stats")
    Map<String, Object> stats() {
        return Map.of("calls", calls.get(), "retries", retries.get(), "budgetDenied", budgetDenied.get(), "fastFail", fastFail.get(),
                "cb", cb.getState().toString(), "perSecond", new TreeMap<>(perSecond));
    }

    @GetMapping("/api")
    ResponseEntity<String> api(@RequestHeader(value = "traceparent", required = false) String tp,
                               @RequestHeader(value = "X-Deadline-Ms", required = false) Long deadlineHeader) {
        long t0 = System.nanoTime();
        calls.incrementAndGet();
        perSecond.computeIfAbsent(System.currentTimeMillis() / 1000, k -> new AtomicLong()).incrementAndGet();
        String trace = tp != null ? tp.split("-")[1] : hex(16);
        String parent = tp != null ? tp.split("-")[2] : "-";
        String span = hex(8);
        long budget = RESILIENT ? (deadlineHeader != null ? deadlineHeader : 1000) : Long.MAX_VALUE;
        int status;
        String body;
        try {
            if (NEXT.isEmpty()) {                                          // C: praca
                long work = delayMs;
                if (RESILIENT && work > budget) {                          // świadomość deadline’u po stronie serwera
                    Thread.sleep(Math.max(0, budget));
                    status = 504; body = "C: deadline";
                } else { Thread.sleep(work); status = 200; body = "C ok"; }
            } else {
                var r = callNext(trace, span, budget, t0);
                status = r.getStatusCode().value(); body = SVC + "→" + r.getBody();
            }
        } catch (Exception e) {
            status = 503; body = SVC + ": " + e.getClass().getSimpleName();
        }
        long ms = (System.nanoTime() - t0) / 1_000_000;
        LOG.info("span trace={} span={} parent={} svc={} status={} ms={}", trace, span, parent, SVC, status, ms);
        return ResponseEntity.status(status).header("X-Trace-Id", trace).body(body);
    }

    ResponseEntity<String> callNext(String trace, String span, long budget, long t0) throws Exception {
        if (!RESILIENT) {
            Exception last = null;
            for (int attempt = 1; attempt <= 3; attempt++) {               // naiwnie: 3 próby po 2 s, bez przerwy, na każdej warstwie
                if (attempt > 1) retries.incrementAndGet();
                try {
                    var r = once(trace, span, 2_000, null);
                    if (r.getStatusCode().is2xxSuccessful()) return r;
                    last = new IllegalStateException("status " + r.getStatusCode().value());
                } catch (Exception e) { last = e; }
            }
            throw last;
        }
        int attempts = "A".equals(SVC) ? 2 : 1;                            // retry tylko na brzegu
        if ("A".equals(SVC)) synchronized (retryTokens) { if (retryTokens.sum() < 5) retryTokens.add(0.1); }
        Exception last = null;
        for (int attempt = 1; attempt <= attempts; attempt++) {
            long remaining = budget - (System.nanoTime() - t0) / 1_000_000 - 20;
            if (remaining < 50) { budgetDenied.incrementAndGet(); return ResponseEntity.status(504).body("budżet wyczerpany w " + SVC); }
            if (attempt > 1) {
                boolean allowed;
                synchronized (retryTokens) { allowed = retryTokens.sum() >= 1; if (allowed) retryTokens.add(-1); }
                if (!allowed) { budgetDenied.incrementAndGet(); break; }
                retries.incrementAndGet();
                Thread.sleep(ThreadLocalRandom.current().nextLong(1, 100));  // pełny jitter
                remaining = budget - (System.nanoTime() - t0) / 1_000_000 - 20;
                if (remaining < 50) break;
            }
            long timeout = remaining;
            try {
                var r = Bulkhead.decorateCheckedSupplier(bulkhead,
                        CircuitBreaker.decorateCheckedSupplier(cb, () -> {
                            var resp = once(trace, span, timeout, timeout);
                            if (resp.getStatusCode().is5xxServerError()) throw new IllegalStateException("status " + resp.getStatusCode().value());
                            return resp;
                        })).get();
                return r;
            } catch (io.github.resilience4j.circuitbreaker.CallNotPermittedException | io.github.resilience4j.bulkhead.BulkheadFullException e) {
                fastFail.incrementAndGet();
                return ResponseEntity.status(503).body("degraded: " + e.getClass().getSimpleName() + " w " + SVC);
            } catch (Throwable e) { last = e instanceof Exception ex ? ex : new RuntimeException(e); }
        }
        throw last != null ? last : new IllegalStateException("bez prób");
    }

    ResponseEntity<String> once(String trace, String span, long readTimeoutMs, Long deadline) {
        var f = new JdkClientHttpRequestFactory(http);                    // wspólny klient (pula połączeń), timeout per wywołanie
        f.setReadTimeout(Duration.ofMillis(Math.max(1, readTimeoutMs)));
        var spec = RestClient.builder().requestFactory(f).build().get().uri(NEXT).header("traceparent", "00-" + trace + "-" + span + "-01");
        if (deadline != null) spec = spec.header("X-Deadline-Ms", String.valueOf(deadline));
        return spec.exchange((req, res) -> ResponseEntity.status(res.getStatusCode()).body(new String(res.getBody().readAllBytes())));
    }

    static String hex(int bytes) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < bytes; i++) sb.append(String.format("%02x", ThreadLocalRandom.current().nextInt(256)));
        return sb.toString();
    }
}
