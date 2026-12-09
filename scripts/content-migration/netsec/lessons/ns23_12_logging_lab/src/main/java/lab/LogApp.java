package lab;

import jakarta.servlet.http.HttpServletRequest;
import java.util.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.http.ResponseEntity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.annotation.*;

/**
 * Lab 23/12: te same zdarzenia logowane na dwa sposoby. lab.secure=false — „printf debugging” w tekście:
 * konkatenacja danych od użytkownika, hasło i token w logu, brak zdarzeń autoryzacji. lab.secure=true — zdarzenia
 * bezpieczeństwa wg OWASP Logging Vocabulary jako pary klucz–wartość (SLF4J 2), zapisywane przez wbudowane
 * w Spring Boot 3.4 logowanie strukturalne w formacie ECS (Elastic Common Schema).
 */
@SpringBootApplication
public class LogApp {
    public static void main(String[] args) { SpringApplication.run(LogApp.class, args); }

    @Bean
    SecurityFilterChain chain(HttpSecurity http) throws Exception {
        return http.csrf(c -> c.disable()).authorizeHttpRequests(a -> a.anyRequest().permitAll()).build();
    }

    /** Identyfikator korelacji dla każdego żądania (MDC → pole trace.id w zdarzeniach). */
    @Bean
    jakarta.servlet.Filter traceIdFilter() {
        return (req, res, chain) -> {
            MDC.put("traceId", UUID.randomUUID().toString().substring(0, 12));
            try { chain.doFilter(req, res); } finally { MDC.remove("traceId"); }
        };
    }

    /** Zdarzenia bezpieczeństwa (OWASP Logging Vocabulary: authn_login_fail, authz_fail, input_validation_fail…). */
    @Component
    public static class SecurityEvents {
        static final Logger SEC = LoggerFactory.getLogger("security");
        public void log(String action, String outcome, String user, HttpServletRequest rq, String detail) {
            SEC.atInfo()
               .addKeyValue("event.action", action)
               .addKeyValue("event.outcome", outcome)
               .addKeyValue("event.category", action.startsWith("authn") ? "authentication" : action.startsWith("authz") ? "iam" : "web")
               .addKeyValue("user.name", user)
               .addKeyValue("source.ip", Optional.ofNullable(rq.getHeader("X-Forwarded-For")).orElse(rq.getRemoteAddr()))
               .addKeyValue("user_agent.original", String.valueOf(rq.getHeader("User-Agent")))
               .addKeyValue("trace.id", MDC.get("traceId"))
               .log("{} {} {}", action, outcome, detail);
        }
    }

    @RestController
    public static class Api {
        static final Logger LOG = LoggerFactory.getLogger("lab.app");
        static final Map<String, String> USERS = Map.of("alice", "Kubek-2026!", "bob", "Plakat-2026!", "adam", "Admin-2026!");
        static final Map<Long, String> ORDERS = Map.of(1L, "alice", 2L, "alice", 3L, "bob");
        final SecurityEvents ev;
        final boolean secure;

        Api(SecurityEvents ev, @Value("${lab.secure}") boolean secure) { this.ev = ev; this.secure = secure; }

        @PostMapping("/login")
        public ResponseEntity<String> login(@RequestParam String user, @RequestParam String password, HttpServletRequest rq) {
            {
                boolean ok = password.equals(USERS.get(user));
                String token = ok ? "sess_" + UUID.randomUUID() : null;
                if (!secure) {
                    if (ok) LOG.info("Login ok user=" + user + " token=" + token);
                    else LOG.info("Login failed for user " + user + " with password " + password);
                } else {
                    ev.log(ok ? "authn_login_success" : "authn_login_fail", ok ? "success" : "failure", user, rq, ok ? "" : "zle haslo lub login");
                }
                return ok ? ResponseEntity.ok(token) : ResponseEntity.status(401).body("odmowa");
            }
        }

        @GetMapping("/api/orders/{id}")
        public ResponseEntity<String> order(@PathVariable long id, @RequestHeader("X-User") String user, HttpServletRequest rq) {
            String owner = ORDERS.get(id);
            if (!user.equals(owner)) {
                if (secure) ev.log("authz_fail", "failure", user, rq, "orders/" + id);
                return ResponseEntity.status(404).body("brak");
            }
            return ResponseEntity.ok("zamowienie " + id);
        }

        @PostMapping("/api/profile")
        public ResponseEntity<String> profile(@RequestParam String email, @RequestHeader("X-User") String user, HttpServletRequest rq) {
            if (!email.matches("[^@\\s]+@[^@\\s]+\\.[a-z]{2,}")) {
                if (secure) ev.log("input_validation_fail", "failure", user, rq, "email");
                else LOG.warn("Bad email " + email + " from " + user);
                return ResponseEntity.badRequest().body("zly email");
            }
            return ResponseEntity.ok("ok");
        }

        @PostMapping("/admin/roles")
        public ResponseEntity<String> role(@RequestParam String target, @RequestParam String role, @RequestHeader("X-User") String user, HttpServletRequest rq) {
            if (secure) ev.log("authz_admin", "success", user, rq, target + " -> " + role);
            else LOG.debug("role changed"); // poziom DEBUG — w produkcji niewidoczny
            return ResponseEntity.ok("ok");
        }
    }
}
