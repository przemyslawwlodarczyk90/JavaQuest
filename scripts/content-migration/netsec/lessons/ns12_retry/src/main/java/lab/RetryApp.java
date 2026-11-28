package lab;

import io.github.resilience4j.core.IntervalFunction;
import io.github.resilience4j.retry.Retry;
import io.github.resilience4j.retry.RetryConfig;
import java.net.http.HttpClient;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.atomic.DoubleAdder;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;

/**
 * Warstwa łańcucha laboratorium 12/08 (A → B → C → partner). Konfiguracja przez zmienne:
 * NEXT (adres następnej warstwy), ATTEMPTS (łączna liczba prób), BACKOFF (none|fixed|jitter), BASE_MS, BUDGET (0 = bez retry budget,
 * np. 0.1 = ponowienia ≤ 10% żądań). Endpoint POST /orders pokazuje idempotencję z nagłówkiem Idempotency-Key.
 */
@SpringBootApplication
@RestController
public class RetryApp {
    static final String NEXT = System.getenv().getOrDefault("NEXT", "http://wm:8080/partner");
    static final int ATTEMPTS = Integer.parseInt(System.getenv().getOrDefault("ATTEMPTS", "3"));
    static final String BACKOFF = System.getenv().getOrDefault("BACKOFF", "fixed");
    static final long BASE = Long.parseLong(System.getenv().getOrDefault("BASE_MS", "100"));
    static final double BUDGET = Double.parseDouble(System.getenv().getOrDefault("BUDGET", "0"));

    final RestClient next;
    final Retry retry;
    final AtomicLong requests = new AtomicLong(), retries = new AtomicLong(), budgetDenied = new AtomicLong();
    final DoubleAdder tokens = new DoubleAdder();

    RetryApp() {
        var f = new JdkClientHttpRequestFactory(HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(1)).version(HttpClient.Version.HTTP_1_1).build());
        f.setReadTimeout(Duration.ofSeconds(5));
        next = RestClient.builder().requestFactory(f).build();
        IntervalFunction interval = switch (BACKOFF) {
            case "none" -> IntervalFunction.of(1);
            case "jitter" -> n -> java.util.concurrent.ThreadLocalRandom.current().nextLong(1, BASE * (1L << n) + 1);   // pełny jitter: losowo z [0, base·2^n]
            default -> IntervalFunction.ofExponentialBackoff(BASE, 2.0);
        };
        retry = Retry.of("next", RetryConfig.custom().maxAttempts(ATTEMPTS).intervalFunction(interval)
                .retryOnException(e -> (e instanceof HttpServerErrorException || e instanceof ResourceAccessException) && allowRetry())
                .failAfterMaxAttempts(true).build());
        retry.getEventPublisher().onRetry(e -> retries.incrementAndGet());
        tokens.add(10);                                                // zapas startowy budżetu
    }

    /** Retry budget: każde żądanie dokłada BUDGET tokenu, każde ponowienie zużywa 1 (maks. 10 w zapasie). */
    boolean allowRetry() {
        if (BUDGET <= 0) return true;
        synchronized (tokens) {
            if (tokens.sum() >= 1) { tokens.add(-1); return true; }
        }
        budgetDenied.incrementAndGet();
        return false;
    }

    public static void main(String[] a) { SpringApplication.run(RetryApp.class, a); }

    @GetMapping("/call")
    ResponseEntity<String> call() {
        requests.incrementAndGet();
        if (BUDGET > 0) synchronized (tokens) { if (tokens.sum() < 10) tokens.add(BUDGET); }
        try {
            return ResponseEntity.ok(retry.executeSupplier(() -> next.get().uri(NEXT).retrieve().body(String.class)));
        } catch (Exception e) {
            return ResponseEntity.status(503).body("niedostępne: " + e.getClass().getSimpleName());
        }
    }

    @GetMapping("/stats")
    Map<String, Object> stats() { return Map.of("requests", requests.get(), "retries", retries.get(), "budgetDenied", budgetDenied.get()); }

    // --- idempotencja ---
    final Map<String, String> byKey = new ConcurrentHashMap<>();
    final AtomicLong orders = new AtomicLong();

    @PostMapping("/orders")
    ResponseEntity<String> order(@RequestHeader(value = "Idempotency-Key", required = false) String key) throws InterruptedException {
        if (key != null && byKey.containsKey(key)) return ResponseEntity.ok(byKey.get(key) + " (powtórzone, bez nowego zamówienia)");
        Thread.sleep(1500);                                            // wolne przetwarzanie — klient zrezygnuje po 1 s
        String id = "order-" + orders.incrementAndGet();
        if (key != null) {
            String prev = byKey.putIfAbsent(key, id);
            if (prev != null) { orders.decrementAndGet(); return ResponseEntity.ok(prev + " (równoległe powtórzenie)"); }
        }
        return ResponseEntity.status(201).body(id);
    }

    @GetMapping("/orders/count")
    Map<String, Object> count() { return Map.of("orders", orders.get()); }
}
