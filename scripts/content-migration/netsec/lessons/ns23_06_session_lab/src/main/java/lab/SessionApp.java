package lab;

import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jose.jwk.gen.RSAKeyGenerator;
import com.nimbusds.jwt.JWT;
import com.nimbusds.jwt.JWTParser;
import java.time.Duration;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.context.event.EventListener;
import org.springframework.core.annotation.Order;
import org.springframework.security.authentication.event.AbstractAuthenticationFailureEvent;
import org.springframework.security.authentication.event.AuthenticationSuccessEvent;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.bind.annotation.*;

/**
 * Lab 23/06: aplikacja z logowaniem formularzem (sesja) i API z tokenami JWT, w dwóch konfiguracjach.
 * lab.secure=false — typowe skróty: CSRF wyłączony, brak zmiany identyfikatora sesji po logowaniu, własne
 * „wylogowanie” bez unieważnienia sesji, brak limitu prób logowania, JWT dekodowany bez weryfikacji podpisu i dat.
 * lab.secure=true — domyślne mechanizmy Spring Security + walidacja JWT (RS256, iss, aud, exp) + blokada konta.
 */
@SpringBootApplication
public class SessionApp {
    public static void main(String[] args) { SpringApplication.run(SessionApp.class, args); }

    /** Klucz wydawcy tokenów (w produkcji: serwer autoryzacji i JWKS). Testy podpisują nim tokeny. */
    public static final RSAKey ISSUER_KEY;
    static {
        try { ISSUER_KEY = new RSAKeyGenerator(2048).keyID("lab-1").generate(); } catch (Exception e) { throw new IllegalStateException(e); }
    }
    public static final String ISS = "https://auth.sklep.test", AUD = "sklep-api";

    // ---------- blokada konta po nieudanych próbach ----------
    @org.springframework.stereotype.Component
    public static class Attempts {
        final Map<String, Integer> fails = new ConcurrentHashMap<>();
        final Map<String, Instant> lockedUntil = new ConcurrentHashMap<>();
        @Value("${lab.secure}") boolean secure;

        @EventListener
        public void failed(AbstractAuthenticationFailureEvent e) {
            if (!secure) return;
            String u = String.valueOf(e.getAuthentication().getName());
            if (fails.merge(u, 1, Integer::sum) >= 5) lockedUntil.put(u, Instant.now().plus(Duration.ofMinutes(15)));
        }

        @EventListener
        public void ok(AuthenticationSuccessEvent e) { fails.remove(e.getAuthentication().getName()); }

        boolean locked(String u) { Instant t = lockedUntil.get(u); return t != null && t.isAfter(Instant.now()); }
    }

    @Bean
    UserDetailsService users(Attempts attempts) {
        Map<String, String> pw = Map.of("alice", "Kubek-2026!", "bob", "Plakat-2026!");
        return username -> {
            String p = pw.get(username);
            if (p == null) throw new UsernameNotFoundException(username);
            UserDetails u = User.withDefaultPasswordEncoder().username(username).password(p).roles("CUSTOMER")
                    .accountLocked(attempts.locked(username)).build();
            return u;
        };
    }

    // ---------- JWT ----------
    @Bean
    JwtDecoder jwtDecoder(@Value("${lab.secure}") boolean secure) throws Exception {
        if (!secure) {
            // „działa u mnie”: rozkodowanie tokenu bez sprawdzania podpisu, algorytmu, wydawcy, odbiorcy i dat
            return token -> {
                try {
                    JWT jwt = JWTParser.parse(token);
                    Map<String, Object> h = new HashMap<>(jwt.getHeader().toJSONObject());
                    Map<String, Object> c = new HashMap<>(jwt.getJWTClaimsSet().getClaims());
                    c.replaceAll((k, v) -> v instanceof Date d ? d.toInstant() : v);
                    return new Jwt(token, Instant.EPOCH, Instant.now().plusSeconds(3600), h, c);
                } catch (Exception e) {
                    throw new BadJwtException(e.getMessage());
                }
            };
        }
        NimbusJwtDecoder d = NimbusJwtDecoder.withPublicKey(ISSUER_KEY.toRSAPublicKey()).signatureAlgorithm(SignatureAlgorithm.RS256).build();
        JwtTimestampValidator time = new JwtTimestampValidator(Duration.ofSeconds(30));
        d.setJwtValidator(new DelegatingOAuth2TokenValidator<>(time, new JwtIssuerValidator(ISS),
                jwt -> jwt.getAudience() != null && jwt.getAudience().contains(AUD) ? OAuth2TokenValidatorResult.success()
                        : OAuth2TokenValidatorResult.failure(new org.springframework.security.oauth2.core.OAuth2Error("invalid_token", "zly odbiorca", null))));
        return d;
    }

    // ---------- łańcuchy filtrów ----------
    @Bean
    @Order(1)
    SecurityFilterChain api(HttpSecurity http) throws Exception {
        return http.securityMatcher("/api/**")
                .authorizeHttpRequests(a -> a.anyRequest().authenticated())
                .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()))
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .csrf(c -> c.disable()) // API bez ciasteczek — token w nagłówku, CSRF nie dotyczy
                .build();
    }

    @Bean
    @Order(2)
    SecurityFilterChain web(HttpSecurity http, @Value("${lab.secure}") boolean secure) throws Exception {
        http.authorizeHttpRequests(a -> a.requestMatchers("/login", "/logout-naive").permitAll().anyRequest().authenticated())
                .formLogin(Customizer.withDefaults());
        if (!secure) {
            http.csrf(c -> c.disable()).sessionManagement(s -> s.sessionFixation(f -> f.none()));
        }
        return http.build();
    }

    @RestController
    public static class Web {
        @GetMapping("/me") public String me(Authentication a) { return a.getName(); }

        @PostMapping("/transfer") public String transfer(@RequestParam String to, @RequestParam int amount, Authentication a) {
            return "przelew " + amount + " zl od " + a.getName() + " do " + to;
        }

        @GetMapping("/logout-naive") public String naiveLogout() { return "wylogowano (tylko w interfejsie)"; }

        @GetMapping("/api/me") public Map<String, Object> apiMe(@org.springframework.security.core.annotation.AuthenticationPrincipal Jwt jwt) {
            return Map.of("sub", jwt.getSubject(), "aud", String.valueOf(jwt.getAudience()));
        }
    }
}
