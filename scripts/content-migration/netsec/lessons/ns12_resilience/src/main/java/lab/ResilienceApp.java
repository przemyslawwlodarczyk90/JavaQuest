package lab;

import io.github.resilience4j.bulkhead.annotation.Bulkhead;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.ratelimiter.annotation.RateLimiter;
import java.net.http.HttpClient;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;

/** Laboratorium 12/09: wywołania partnera (WireMock) chronione circuit breakerem, bulkheadem i rate limiterem. */
@SpringBootApplication
@RestController
public class ResilienceApp {
    final Partner partner;
    final CircuitBreakerRegistry registry;

    ResilienceApp(Partner partner, CircuitBreakerRegistry registry) { this.partner = partner; this.registry = registry; }

    public static void main(String[] a) { SpringApplication.run(ResilienceApp.class, a); }

    @GetMapping("/quote") String quote() { return partner.quote(); }
    @GetMapping("/report") String report() { return partner.report(); }
    @GetMapping("/limited") String limited() { return partner.limited(); }
    @GetMapping("/ping") String ping() { return "pong"; }

    @GetMapping("/cb")
    Map<String, Object> cb() {
        var c = registry.circuitBreaker("partner");
        var m = c.getMetrics();
        return Map.of("state", c.getState().toString(), "failureRate", m.getFailureRate(), "slowRate", m.getSlowCallRate(),
                "notPermitted", m.getNumberOfNotPermittedCalls(), "buffered", m.getNumberOfBufferedCalls(),
                "fallbacks", partner.fallbackCount(), "partnerCalls", partner.callCount());   // przez metody: Partner jest proxy AOP
    }

    @Service
    static class Partner {
        final AtomicLong fallbacks = new AtomicLong(), calls = new AtomicLong();
        final RestClient rc;

        Partner() {
            var f = new JdkClientHttpRequestFactory(HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(1)).version(HttpClient.Version.HTTP_1_1).build());
            f.setReadTimeout(Duration.ofSeconds(3));
            rc = RestClient.builder().baseUrl(System.getenv().getOrDefault("PARTNER", "http://wm:8080")).requestFactory(f).build();
        }

        @CircuitBreaker(name = "partner", fallbackMethod = "cached")
        public String quote() { calls.incrementAndGet(); return rc.get().uri("/quote").retrieve().body(String.class); }

        public long fallbackCount() { return fallbacks.get(); }
        public long callCount() { return calls.get(); }

        String cached(Throwable t) { fallbacks.incrementAndGet(); return "fallback(" + t.getClass().getSimpleName() + ")"; }

        @Bulkhead(name = "partner")
        public String report() { calls.incrementAndGet(); return rc.get().uri("/report").retrieve().body(String.class); }

        @RateLimiter(name = "partner")
        public String limited() { calls.incrementAndGet(); return rc.get().uri("/report").retrieve().body(String.class); }
    }
}
