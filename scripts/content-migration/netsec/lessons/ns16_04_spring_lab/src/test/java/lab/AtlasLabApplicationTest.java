package lab;

import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.JWSHeader;
import com.nimbusds.jose.crypto.RSASSASigner;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.PlainJWT;
import com.nimbusds.jwt.SignedJWT;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.security.web.FilterChainProxy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.test.web.servlet.MockMvc;

import java.security.KeyPairGenerator;
import java.security.PrivateKey;
import java.time.Instant;
import java.util.Date;
import java.util.List;
import java.util.Map;
import java.util.function.Consumer;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.redirectedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class AtlasLabApplicationTest {

    @Autowired MockMvc mvc;
    @Autowired AtlasLabApplication.LabKeys keys;
    @Autowired AtlasLabApplication.AuthAudit audit;
    @Autowired InMemoryUserDetailsManager users;
    @Autowired FilterChainProxy filterChainProxy;

    private String token(Consumer<JWTClaimsSet.Builder> change) throws Exception {
        return token(change, keys.pair().getPrivate());
    }

    private String token(Consumer<JWTClaimsSet.Builder> change, PrivateKey key) throws Exception {
        Instant now = Instant.now();
        JWTClaimsSet.Builder claims = new JWTClaimsSet.Builder()
            .issuer(AtlasLabApplication.ISSUER)
            .audience(AtlasLabApplication.AUDIENCE)
            .subject("synthetic-user-1")
            .issueTime(Date.from(now))
            .expirationTime(Date.from(now.plusSeconds(300)))
            .claim("scope", "reports.read")
            .claim("tenant", "t1");
        change.accept(claims);
        SignedJWT jwt = new SignedJWT(new JWSHeader(JWSAlgorithm.RS256), claims.build());
        jwt.sign(new RSASSASigner(key));
        return jwt.serialize();
    }

    private static String bearer(String token) {
        return "Bearer " + token;
    }

    @Test
    void apiChainHasBearerFilterAndNoFormLogin() {
        List<SecurityFilterChain> chains = filterChainProxy.getFilterChains();
        assertThat(chains).hasSize(2);
        List<String> api = chains.get(0).getFilters().stream().map(f -> f.getClass().getSimpleName()).toList();
        List<String> web = chains.get(1).getFilters().stream().map(f -> f.getClass().getSimpleName()).toList();
        System.out.println("API CHAIN: " + api);
        System.out.println("WEB CHAIN: " + web);
        assertThat(api).contains("BearerTokenAuthenticationFilter").doesNotContain("UsernamePasswordAuthenticationFilter", "CsrfFilter");
        assertThat(api.indexOf("BearerTokenAuthenticationFilter")).isLessThan(api.indexOf("AuthorizationFilter"));
        assertThat(web).contains("CsrfFilter", "UsernamePasswordAuthenticationFilter");
    }

    @Test
    void anonymousApiGets401ButWebRedirectsToLogin() throws Exception {
        mvc.perform(get("/api/reports/t1")).andExpect(status().isUnauthorized())
            .andExpect(header().string("WWW-Authenticate", "Bearer"));
        mvc.perform(get("/me")).andExpect(status().isFound()).andExpect(redirectedUrl("http://localhost/login"));
        mvc.perform(get("/api/health")).andExpect(status().isOk());
    }

    @Test
    void validTokenReadsOwnTenantOnly() throws Exception {
        String t = token(c -> {});
        mvc.perform(get("/api/reports/t1").header("Authorization", bearer(t))).andExpect(status().isOk())
            .andExpect(header().doesNotExist("Set-Cookie"));
        mvc.perform(get("/api/reports/t2").header("Authorization", bearer(t))).andExpect(status().isForbidden());
    }

    @Test
    void missingScopeIsForbiddenNotUnauthorized() throws Exception {
        String t = token(c -> c.claim("scope", "profile"));
        mvc.perform(get("/api/reports/t1").header("Authorization", bearer(t))).andExpect(status().isForbidden());
    }

    @Test
    void decoderRejectsWrongAudienceIssuerExpiryKeyAndAlgNone() throws Exception {
        Instant past = Instant.now().minusSeconds(3600);
        PrivateKey otherKey = KeyPairGenerator.getInstance("RSA").generateKeyPair().getPrivate();
        Map<String, String> bad = Map.of(
            "audience", token(c -> c.audience("other-api")),
            "issuer", token(c -> c.issuer("https://evil.example.test")),
            "expired", token(c -> c.issueTime(Date.from(past)).expirationTime(Date.from(past.plusSeconds(60)))),
            "foreign key", token(c -> {}, otherKey),
            "alg none", new PlainJWT(new JWTClaimsSet.Builder().issuer(AtlasLabApplication.ISSUER)
                .audience(AtlasLabApplication.AUDIENCE).subject("x").claim("scope", "reports.read")
                .claim("tenant", "t1").expirationTime(Date.from(Instant.now().plusSeconds(300))).build()).serialize());
        for (Map.Entry<String, String> e : bad.entrySet()) {
            mvc.perform(get("/api/reports/t1").header("Authorization", bearer(e.getValue())))
                .andExpect(status().isUnauthorized());
            System.out.println("REJECT: " + e.getKey());
        }
        assertThat(audit.lines()).anyMatch(l -> l.contains("\"event\":\"authn.failure\"") && l.contains("InvalidBearerTokenException")
            && l.contains("\"principal\":\"bearer:"));
        assertThat(audit.lines()).noneMatch(l -> l.contains("eyJ") || l.contains("ProviderNotFoundException"));
    }

    @Test
    void invalidTokenIsRejectedEvenOnPermitAllEndpoint() throws Exception {
        Instant past = Instant.now().minusSeconds(3600);
        String expired = token(c -> c.issueTime(Date.from(past)).expirationTime(Date.from(past.plusSeconds(60))));
        mvc.perform(get("/api/health").header("Authorization", bearer(expired))).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/health")).andExpect(status().isOk());
    }

    @Test
    void adminEndpointRequiresRoleFromRolesClaim() throws Exception {
        mvc.perform(post("/api/admin/rotate").header("Authorization", bearer(token(c -> {}))))
            .andExpect(status().isForbidden());
        mvc.perform(post("/api/admin/rotate").header("Authorization", bearer(token(c -> c.claim("roles", List.of("ADMIN"))))))
            .andExpect(status().isOk());
    }

    @Test
    void jwtPostProcessorSkipsDecoderSoItTestsOnlyAuthorization() throws Exception {
        // jwt() wstawia gotowe uwierzytelnienie: audience/issuer/podpis NIE są tu sprawdzane.
        mvc.perform(get("/api/reports/t1").with(jwt()
                .jwt(j -> j.audience(List.of("other-api")).claim("tenant", "t1"))
                .authorities(new SimpleGrantedAuthority("SCOPE_reports.read"))))
            .andExpect(status().isOk());
    }

    @Test
    void formLoginNeedsCsrfAndAuditsWithoutSecrets() throws Exception {
        mvc.perform(post("/login").param("username", "analyst").param("password", "analyst-pass-1"))
            .andExpect(status().isForbidden());
        mvc.perform(post("/login").with(csrf()).param("username", "analyst").param("password", "wrong-guess"))
            .andExpect(status().isFound()).andExpect(redirectedUrl("/login?error"));
        mvc.perform(post("/login").with(csrf()).param("username", "analyst").param("password", "analyst-pass-1"))
            .andExpect(status().isFound()).andExpect(redirectedUrl("/"));
        assertThat(audit.lines()).anyMatch(l -> l.contains("authn.failure") && l.contains("BadCredentialsException"));
        assertThat(audit.lines()).anyMatch(l -> l.contains("authn.success") && l.contains("\"principal\":\"analyst\""));
        assertThat(audit.lines()).noneMatch(l -> l.contains("analyst-pass-1") || l.contains("wrong-guess"));
        audit.lines().forEach(l -> System.out.println("AUDIT: " + l));
        System.out.println("RESULT: OK");
    }

    @Test
    void legacyHashIsUpgradedAfterSuccessfulLogin() throws Exception {
        assertThat(users.loadUserByUsername("legacy").getPassword()).startsWith("{pbkdf2@SpringSecurity_v5_8}");
        mvc.perform(post("/login").with(csrf()).param("username", "legacy").param("password", "legacy-pass-1"))
            .andExpect(status().isFound()).andExpect(redirectedUrl("/"));
        assertThat(users.loadUserByUsername("legacy").getPassword()).startsWith("{bcrypt}$2a$10$");
    }

    @Test
    @WithMockUser(username = "analyst")
    void stateChangingWebRequestNeedsCsrfAndHasSecurityHeaders() throws Exception {
        mvc.perform(post("/profile")).andExpect(status().isForbidden());
        mvc.perform(post("/profile").with(csrf())).andExpect(status().isOk());
        mvc.perform(get("/me")).andExpect(status().isOk())
            .andExpect(header().string("X-Content-Type-Options", "nosniff"))
            .andExpect(header().string("X-Frame-Options", "DENY"))
            .andExpect(header().string("Content-Security-Policy", "default-src 'self'; frame-ancestors 'none'"))
            .andExpect(header().string("Cache-Control", "no-cache, no-store, max-age=0, must-revalidate"));
    }
}
