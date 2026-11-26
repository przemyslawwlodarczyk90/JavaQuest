package lab;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.event.EventListener;
import org.springframework.core.annotation.Order;
import org.springframework.core.convert.converter.Converter;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.ProviderNotFoundException;
import org.springframework.security.authentication.event.AbstractAuthenticationFailureEvent;
import org.springframework.security.oauth2.server.resource.authentication.BearerTokenAuthenticationToken;
import org.springframework.security.authentication.event.AuthenticationSuccessEvent;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.crypto.password.Pbkdf2PasswordEncoder;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.security.access.prepost.PreAuthorize;

import java.nio.charset.StandardCharsets;
import java.security.KeyPair;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.security.KeyPairGenerator;
import java.security.interfaces.RSAPublicKey;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CopyOnWriteArrayList;

/**
 * Laboratorium: dwa łańcuchy filtrów (API z JWT oraz panel z formularzem i sesją),
 * DelegatingPasswordEncoder z migracją hashy, mapowanie claimów na role i audyt JSON.
 * Klucz RSA jest generowany lokalnie, aby testy mogły podpisywać syntetyczne tokeny.
 * W prawdziwym wdrożeniu dekoder buduje się z issuer-uri / jwk-set-uri dostawcy (np. Keycloak).
 */
@SpringBootApplication
public class AtlasLabApplication {
    public static final String ISSUER = "https://idp.example.test/realms/atlas";
    public static final String AUDIENCE = "atlas-api";

    public static void main(String[] args) {
        SpringApplication.run(AtlasLabApplication.class, args);
    }

    /** Lokalny klucz laboratorium. Nie zastępuje JWKS ani rotacji kluczy dostawcy. */
    @Component
    public static class LabKeys {
        private final KeyPair pair;

        public LabKeys() throws Exception {
            KeyPairGenerator generator = KeyPairGenerator.getInstance("RSA");
            generator.initialize(2048);
            this.pair = generator.generateKeyPair();
        }

        public KeyPair pair() {
            return pair;
        }
    }

    @Configuration
    @EnableMethodSecurity
    static class SecurityConfig {

        @Bean
        @Order(1)
        SecurityFilterChain api(HttpSecurity http, JwtDecoder decoder) throws Exception {
            http.securityMatcher("/api/**")
                .authorizeHttpRequests(auth -> auth
                    .requestMatchers(HttpMethod.GET, "/api/health").permitAll()
                    .requestMatchers("/api/admin/**").hasRole("ADMIN")
                    .anyRequest().authenticated())
                .oauth2ResourceServer(rs -> rs.jwt(jwt -> jwt
                    .decoder(decoder)
                    .jwtAuthenticationConverter(authenticationConverter())))
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                // Bearer w nagłówku Authorization, brak cookies uwierzytelniających: CSRF nie dotyczy tego łańcucha.
                .csrf(csrf -> csrf.disable());
            return http.build();
        }

        @Bean
        @Order(2)
        SecurityFilterChain web(HttpSecurity http) throws Exception {
            http.authorizeHttpRequests(auth -> auth
                    .requestMatchers("/login", "/error").permitAll()
                    .anyRequest().authenticated())
                .formLogin(Customizer.withDefaults())
                .sessionManagement(s -> s.sessionFixation(f -> f.changeSessionId()))
                .headers(h -> h.contentSecurityPolicy(csp ->
                    csp.policyDirectives("default-src 'self'; frame-ancestors 'none'")));
            return http.build();
        }

        @Bean
        JwtDecoder jwtDecoder(LabKeys keys) {
            NimbusJwtDecoder decoder = NimbusJwtDecoder
                .withPublicKey((RSAPublicKey) keys.pair().getPublic())
                .build();
            OAuth2TokenValidator<Jwt> audience = jwt -> jwt.getAudience().contains(AUDIENCE)
                ? OAuth2TokenValidatorResult.success()
                : OAuth2TokenValidatorResult.failure(new OAuth2Error("invalid_token", "audience", null));
            decoder.setJwtValidator(new DelegatingOAuth2TokenValidator<>(
                JwtValidators.createDefaultWithIssuer(ISSUER), audience));
            return decoder;
        }

        static JwtAuthenticationConverter authenticationConverter() {
            JwtGrantedAuthoritiesConverter scopes = new JwtGrantedAuthoritiesConverter();
            JwtGrantedAuthoritiesConverter roles = new JwtGrantedAuthoritiesConverter();
            roles.setAuthoritiesClaimName("roles");
            roles.setAuthorityPrefix("ROLE_");
            Converter<Jwt, Collection<GrantedAuthority>> both = jwt -> {
                List<GrantedAuthority> all = new ArrayList<>(scopes.convert(jwt));
                all.addAll(roles.convert(jwt));
                return all;
            };
            JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
            converter.setJwtGrantedAuthoritiesConverter(both);
            return converter;
        }

        @Bean
        PasswordEncoder passwordEncoder() {
            return PasswordEncoderFactories.createDelegatingPasswordEncoder();
        }

        @Bean
        InMemoryUserDetailsManager users(PasswordEncoder encoder) {
            String legacyHash = "{pbkdf2@SpringSecurity_v5_8}"
                + Pbkdf2PasswordEncoder.defaultsForSpringSecurity_v5_8().encode("legacy-pass-1");
            return new InMemoryUserDetailsManager(
                User.withUsername("analyst").password(encoder.encode("analyst-pass-1")).roles("USER").build(),
                User.withUsername("legacy").password(legacyHash).roles("USER").build());
        }
    }

    /** Zdarzenia uwierzytelnienia jako linie JSON dla SIEM. Bez haseł i tokenów. */
    @Component
    public static class AuthAudit {
        private static final Logger LOG = LoggerFactory.getLogger("security.audit");
        private final ObjectMapper json = new ObjectMapper();
        private final List<String> lines = new CopyOnWriteArrayList<>();

        @EventListener
        public void success(AuthenticationSuccessEvent event) {
            write("authn.success", event.getAuthentication(), null);
        }

        @EventListener
        public void failure(AbstractAuthenticationFailureEvent event) {
            // Hierarchia ProviderManager (lokalny + globalny) publikuje dodatkowo ProviderNotFoundException
            // dla typu, którego globalny manager nie obsługuje. To szum, nie druga próba logowania.
            if (event.getException() instanceof ProviderNotFoundException) return;
            write("authn.failure", event.getAuthentication(), event.getException().getClass().getSimpleName());
        }

        private void write(String type, Authentication auth, String reason) {
            Map<String, Object> line = new LinkedHashMap<>();
            line.put("ts", Instant.now().toString());
            line.put("event", type);
            // BearerTokenAuthenticationToken.getName() zwraca SUROWY token. Nigdy nie loguj go wprost:
            // zapisujemy tylko krótki odcisk SHA-256 do korelacji zdarzeń.
            line.put("principal", auth instanceof BearerTokenAuthenticationToken bearer
                ? "bearer:" + fingerprint(bearer.getToken()) : auth.getName());
            line.put("mechanism", auth.getClass().getSimpleName());
            if (reason != null) line.put("reason", reason);
            try {
                String text = json.writeValueAsString(line);
                lines.add(text);
                LOG.info(text);
            } catch (Exception e) {
                throw new IllegalStateException(e);
            }
        }

        static String fingerprint(String value) {
            try {
                byte[] hash = MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8));
                return HexFormat.of().formatHex(hash, 0, 6);
            } catch (Exception e) {
                throw new IllegalStateException(e);
            }
        }

        public List<String> lines() {
            return lines;
        }
    }

    @RestController
    static class AtlasController {
        @GetMapping("/api/health")
        Map<String, String> health() {
            return Map.of("status", "UP");
        }

        @GetMapping("/api/reports/{tenant}")
        @PreAuthorize("hasAuthority('SCOPE_reports.read') and #tenant == principal.claims['tenant']")
        Map<String, String> report(@PathVariable String tenant) {
            return Map.of("tenant", tenant, "report", "synthetic");
        }

        @PostMapping("/api/admin/rotate")
        Map<String, String> rotate() {
            return Map.of("rotated", "true");
        }

        @GetMapping("/me")
        String me(Authentication authentication) {
            return authentication.getName();
        }

        @PostMapping("/profile")
        String profile() {
            return "saved";
        }
    }
}
