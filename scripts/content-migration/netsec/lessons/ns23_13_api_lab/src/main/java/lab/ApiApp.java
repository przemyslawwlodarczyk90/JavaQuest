package lab;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.ConsumptionProbe;
import jakarta.servlet.Filter;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.IntStream;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.http.ResponseEntity;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

/**
 * Lab 23/13: API sklepu. lab.secure=false — CORS z wzorcem *.sklep.test* i „null”, brak limitów żądań, rozmiaru
 * i stron, stara wersja API (v1) nadal aktywna. lab.secure=true — CORS z dokładną listą, Bucket4j (logowanie: 5/min
 * na IP i login; API: 60/min na IP), limit rozmiaru treści, maksymalny rozmiar strony, v1 wyłączone (410).
 */
@SpringBootApplication
public class ApiApp {
    public static void main(String[] args) { SpringApplication.run(ApiApp.class, args); }

    @Bean
    SecurityFilterChain chain(HttpSecurity http) throws Exception {
        return http.cors(Customizer.withDefaults()).csrf(c -> c.disable()).authorizeHttpRequests(a -> a.anyRequest().permitAll()).build();
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource(@Value("${lab.secure}") boolean secure) {
        CorsConfiguration c = new CorsConfiguration();
        if (secure) c.setAllowedOrigins(List.of("https://sklep.test", "https://panel.sklep.test"));
        else c.setAllowedOriginPatterns(List.of("https://*sklep.test*", "null")); // „żeby działały subdomeny i podgląd z pliku”
        c.setAllowedMethods(secure ? List.of("GET", "POST") : List.of("*"));
        c.setAllowedHeaders(List.of("Content-Type", "Authorization"));
        c.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource s = new UrlBasedCorsConfigurationSource();
        s.registerCorsConfiguration("/**", c);
        return s;
    }

    /** Limity: rozmiar treści i tempo żądań (Bucket4j, kubełek żetonów w pamięci — w klastrze: Redis/JCache). */
    @Bean
    Filter limits(@Value("${lab.secure}") boolean secure) {
        Map<String, Bucket> buckets = new ConcurrentHashMap<>();
        return (req, res, chain) -> {
            HttpServletRequest rq = (HttpServletRequest) req;
            HttpServletResponse rs = (HttpServletResponse) res;
            if (secure) {
                if (rq.getContentLengthLong() > 64 * 1024) { rs.sendError(413, "treść większa niż 64 KB"); return; }
                boolean login = rq.getRequestURI().equals("/login");
                String key = login ? "login:" + rq.getRemoteAddr() + ":" + rq.getParameter("user") : "api:" + rq.getRemoteAddr();
                Bucket b = buckets.computeIfAbsent(key, k -> Bucket.builder()
                        .addLimit(login ? Bandwidth.builder().capacity(5).refillIntervally(5, Duration.ofMinutes(1)).build()
                                : Bandwidth.builder().capacity(60).refillGreedy(60, Duration.ofMinutes(1)).build()).build());
                ConsumptionProbe p = b.tryConsumeAndReturnRemaining(1);
                if (!p.isConsumed()) {
                    rs.setHeader("Retry-After", String.valueOf(Math.max(1, p.getNanosToWaitForRefill() / 1_000_000_000)));
                    rs.sendError(429, "za dużo żądań");
                    return;
                }
                rs.setHeader("X-RateLimit-Remaining", String.valueOf(p.getRemainingTokens()));
            }
            chain.doFilter(req, res);
        };
    }

    @RestController
    public static class Api {
        final boolean secure;
        Api(@Value("${lab.secure}") boolean secure) { this.secure = secure; }

        @PostMapping("/login")
        public ResponseEntity<String> login(@RequestParam String user, @RequestParam String password) {
            return password.equals("Kubek-2026!") && user.equals("alice") ? ResponseEntity.ok("token") : ResponseEntity.status(401).body("odmowa");
        }

        @GetMapping("/api/v2/products")
        public Map<String, Object> products(@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
            int s = secure ? Math.min(Math.max(size, 1), 100) : size; // maksymalny rozmiar strony
            List<Map<String, Object>> items = IntStream.range(0, s).mapToObj(i -> Map.<String, Object>of("id", page * s + i, "nazwa", "produkt " + i)).toList();
            return Map.of("page", page, "size", s, "items", items);
        }

        @PostMapping("/api/v2/reviews")
        public Map<String, Object> review(@RequestBody Map<String, Object> body) { return Map.of("zapisano", String.valueOf(body.get("text")).length()); }

        @DeleteMapping("/api/v2/reviews/{id}")
        public Map<String, Object> deleteReview(@PathVariable long id) { return Map.of("usunieto", id); }

        // stara wersja API: bez autoryzacji obiektu, zwraca e-maile wszystkich klientów
        @GetMapping("/api/v1/customers")
        public ResponseEntity<Object> v1() {
            if (secure) return ResponseEntity.status(410).body(Map.of("blad", "wersja v1 wycofana, użyj /api/v2"));
            return ResponseEntity.ok(List.of(Map.of("id", 1, "email", "alice@example.test"), Map.of("id", 2, "email", "bob@example.test")));
        }
    }
}
