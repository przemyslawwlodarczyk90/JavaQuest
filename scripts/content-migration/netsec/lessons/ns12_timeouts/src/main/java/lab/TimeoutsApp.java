package lab;

import java.net.http.HttpClient;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;

/**
 * Sklep laboratorium 12/07: /checkout woła partnera (WireMock) przez RestClient.
 * PARTNER_TIMEOUT_MS=0 → brak timeoutu odczytu (błąd), >0 → timeout; nagłówek X-Deadline-Ms → budżet czasu z propagacją.
 */
@SpringBootApplication
@RestController
public class TimeoutsApp {
    static final long TIMEOUT = Long.parseLong(System.getenv().getOrDefault("PARTNER_TIMEOUT_MS", "0"));
    static final String PARTNER = System.getenv().getOrDefault("PARTNER", "http://wm:8080");
    final AtomicLong skipped = new AtomicLong();

    public static void main(String[] a) { SpringApplication.run(TimeoutsApp.class, a); }

    RestClient client(long readMs) {
        var f = new JdkClientHttpRequestFactory(HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(1)).version(HttpClient.Version.HTTP_1_1).build());
        if (readMs > 0) f.setReadTimeout(Duration.ofMillis(readMs));
        return RestClient.builder().baseUrl(PARTNER).requestFactory(f).build();
    }

    final RestClient fixed = client(TIMEOUT);

    @GetMapping("/ping")
    Map<String, Object> ping() { return Map.of("pong", true); }

    @GetMapping("/checkout")
    ResponseEntity<Map<String, Object>> checkout(@RequestHeader(value = "X-Deadline-Ms", required = false) Long budget) {
        long t0 = System.nanoTime();
        long own = 15;                                                 // praca własna przed wywołaniem partnera
        try { Thread.sleep(own); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        RestClient rc = fixed;
        long passed = -1;
        if (budget != null) {
            long remaining = budget - (System.nanoTime() - t0) / 1_000_000 - 10;   // 10 ms rezerwy na odpowiedź
            if (remaining < 50) {                                      // nie ma sensu wołać — i tak nie zdążymy
                skipped.incrementAndGet();
                return ResponseEntity.status(504).body(Map.of("error", "budżet wyczerpany przed wywołaniem partnera", "remainingMs", remaining));
            }
            passed = TIMEOUT > 0 ? Math.min(remaining, TIMEOUT) : remaining;
            rc = client(passed);
        }
        try {
            var r = rc.get().uri("/partner").header("X-Deadline-Ms", String.valueOf(passed)).retrieve().body(String.class);
            return ResponseEntity.ok(Map.of("partner", r, "ms", (System.nanoTime() - t0) / 1_000_000));
        } catch (RuntimeException e) {                                  // ResourceAccessException i inne błędy wywołania
            return ResponseEntity.status(503).body(Map.of("error", "partner: " + (e instanceof org.springframework.core.NestedRuntimeException n ? n.getMostSpecificCause() : e).getClass().getSimpleName(),
                    "ms", (System.nanoTime() - t0) / 1_000_000, "partnerTimeoutMs", passed > 0 ? passed : TIMEOUT));
        }
    }

    @GetMapping("/skipped")
    Map<String, Object> skipped() { return Map.of("skipped", skipped.get()); }
}
