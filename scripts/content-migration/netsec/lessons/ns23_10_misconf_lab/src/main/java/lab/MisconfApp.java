package lab;

import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

/**
 * Lab 23/10: ta sama aplikacja w konfiguracji „jak po pierwszym wdrożeniu” (lab.secure=false + właściwości
 * z testu) i poprawionej. Różnice są niemal wyłącznie w konfiguracji — dokładnie tym, czym jest A02:2025.
 */
@SpringBootApplication
public class MisconfApp {
    public static void main(String[] args) { SpringApplication.run(MisconfApp.class, args); }

    @Value("${app.payment.api-key}") String apiKey; // sekret trzymany w pamięci aplikacji

    @Bean
    SecurityFilterChain chain(HttpSecurity http, @Value("${lab.secure}") boolean secure) throws Exception {
        http.cors(Customizer.withDefaults()).httpBasic(Customizer.withDefaults()).csrf(c -> c.ignoringRequestMatchers("/h2-console/**", "/api/**"));
        if (!secure) {
            http.headers(h -> h.disable()) // „bo H2 console nie działała w ramce”
                .authorizeHttpRequests(a -> a.requestMatchers("/admin/**").authenticated().anyRequest().permitAll());
        } else {
            http.authorizeHttpRequests(a -> a
                    .requestMatchers("/actuator/health", "/actuator/info", "/api/**", "/error").permitAll()
                    .requestMatchers("/admin/**").hasRole("ADMIN")
                    .anyRequest().denyAll());
        }
        return http.build();
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource(@Value("${lab.secure}") boolean secure) {
        CorsConfiguration c = new CorsConfiguration();
        if (secure) c.setAllowedOrigins(List.of("https://sklep.test"));
        else c.setAllowedOriginPatterns(List.of("*")); // „bo front na localhost:3000 nie działał”
        c.setAllowedMethods(List.of("GET", "POST"));
        c.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource s = new UrlBasedCorsConfigurationSource();
        s.registerCorsConfiguration("/**", c);
        return s;
    }

    @RestController
    public static class Api {
        @GetMapping("/api/products") public List<Map<String, Object>> products() { return List.of(Map.of("id", 1, "nazwa", "kubek", "cena", 39)); }
        @GetMapping("/api/fail") public String fail() { throw new IllegalStateException("Nie udało się połączyć z jdbc:postgresql://db-prod.internal:5432/sklep jako sklep_app"); }
        @GetMapping("/admin/stats") public Map<String, Object> stats() { return Map.of("zamowienia", 1234); }
    }
}
