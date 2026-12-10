package lab;

import java.util.List;
import java.util.Map;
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

/** Wersja po poprawkach (lab 23/15): bez gałęzi „żeby działało” — kod nie zawiera niebezpiecznej konfiguracji. */
@SpringBootApplication
public class MisconfApp {
    public static void main(String[] args) { SpringApplication.run(MisconfApp.class, args); }

    @Bean
    SecurityFilterChain chain(HttpSecurity http) throws Exception {
        http.cors(Customizer.withDefaults()).httpBasic(Customizer.withDefaults())
            .csrf(c -> c.ignoringRequestMatchers("/api/**"))
            .headers(h -> h.contentSecurityPolicy(p -> p.policyDirectives("default-src 'none'; frame-ancestors 'none'")))
            .authorizeHttpRequests(a -> a
                .requestMatchers("/actuator/health", "/actuator/info", "/api/**", "/error").permitAll()
                .requestMatchers("/admin/**").hasRole("ADMIN")
                .anyRequest().denyAll());
        return http.build();
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration c = new CorsConfiguration();
        c.setAllowedOrigins(List.of("https://sklep.test"));
        c.setAllowedMethods(List.of("GET", "POST"));
        c.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource s = new UrlBasedCorsConfigurationSource();
        s.registerCorsConfiguration("/**", c);
        return s;
    }

    @RestController
    public static class Api {
        @GetMapping("/api/products") public List<Map<String, Object>> products() { return List.of(Map.of("id", 1, "nazwa", "kubek", "cena", 39)); }
        @GetMapping("/admin/stats") public Map<String, Object> stats() { return Map.of("zamowienia", 1234); }
    }
}
