package lab;

import java.io.StringReader;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import javax.xml.parsers.DocumentBuilderFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.util.HtmlUtils;
import org.xml.sax.InputSource;

/**
 * Boss 23/16: API sklepu z 15 celowymi błędami (B01–B15). lab.fixed=false — wersja podatna, true — po poprawkach.
 * Każdy błąd ma w kodzie znacznik „// Bxx”, a poprawka jest w gałęzi fixed. W prawdziwym projekcie zostaje tylko
 * gałąź bezpieczna — przełącznik istnieje wyłącznie po to, by te same testy regresji uruchomić na obu wersjach.
 */
@SpringBootApplication
public class BossApp {
    public static void main(String[] args) { SpringApplication.run(BossApp.class, args); }

    @Bean
    SecurityFilterChain chain(HttpSecurity http, @Value("${lab.fixed}") boolean fixed) throws Exception {
        http.httpBasic(Customizer.withDefaults()).cors(Customizer.withDefaults()).csrf(c -> c.ignoringRequestMatchers("/api/**"));
        if (!fixed) {
            http.headers(h -> h.disable())                                                               // B15
                .authorizeHttpRequests(a -> a
                    .requestMatchers("/api/admin/**", "/api/me", "/api/orders/**", "/api/invoices").authenticated() // B04
                    .anyRequest().permitAll());                                                          // B12
        } else {
            http.headers(h -> h.contentSecurityPolicy(p -> p.policyDirectives("default-src 'none'; frame-ancestors 'none'")))
                .authorizeHttpRequests(a -> a
                    .requestMatchers("/api/admin/**").hasRole("ADMIN")
                    .requestMatchers("/api/me", "/api/orders/**", "/api/invoices").authenticated()
                    .requestMatchers("/api/products", "/api/hello", "/api/login", "/api/register", "/api/go", "/api/avatar",
                                     "/api/import", "/api/report", "/actuator/health", "/error").permitAll()
                    .anyRequest().denyAll());
        }
        return http.build();
    }

    @Bean
    UserDetailsService users() {
        return new InMemoryUserDetailsManager(
            User.withUsername("alice").password("{noop}alice-pass").roles("USER").build(),
            User.withUsername("bob").password("{noop}bob-pass").roles("USER").build(),
            User.withUsername("admin").password("{noop}admin-pass").roles("ADMIN").build());
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource(@Value("${lab.fixed}") boolean fixed) {
        CorsConfiguration c = new CorsConfiguration();
        if (fixed) c.setAllowedOrigins(List.of("https://sklep.test"));
        else c.setAllowedOriginPatterns(List.of("*"));                                                   // B14
        c.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE"));
        c.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource s = new UrlBasedCorsConfigurationSource();
        s.registerCorsConfiguration("/**", c);
        return s;
    }

    @Bean
    ApplicationRunner seed(Api api) {
        return a -> { api.store("alice", "Lato2026!", "alice@sklep.test", "USER"); api.store("bob", "Wiosna2026!", "bob@sklep.test", "USER"); api.files(); };
    }

    @RestController
    @RequestMapping("/api")
    public static class Api {
        final JdbcTemplate db;
        final boolean fixed;
        final BCryptPasswordEncoder bcrypt = new BCryptPasswordEncoder(4);       // koszt 4 tylko w labie (szybkie testy)
        final Map<String, AtomicInteger> failures = new ConcurrentHashMap<>();
        public Path invoices;

        Api(JdbcTemplate db, @Value("${lab.fixed}") boolean fixed) { this.db = db; this.fixed = fixed; }

        void files() throws Exception {
            Path root = Files.createTempDirectory(Files.createDirectories(Path.of("target", "tmp")), "ns2316"); // na dysku projektu, nie w %TEMP%
            invoices = Files.createDirectories(root.resolve("invoices"));
            Files.writeString(invoices.resolve("alice-101.txt"), "Faktura 101: kubek 39 zł");
            Files.writeString(invoices.resolve("bob-202.txt"), "Faktura 202: plecak 199 zł");
            Files.writeString(root.resolve("app-secret.txt"), "SECRET-LAB-db-password=Tajne123");
        }

        String encode(String password) throws Exception {
            if (fixed) return bcrypt.encode(password);
            return HexFormat.of().formatHex(MessageDigest.getInstance("MD5").digest(password.getBytes(StandardCharsets.UTF_8))); // B06
        }

        void store(String user, String password, String email, String role) throws Exception {
            db.update("MERGE INTO app_users KEY(username) VALUES (?, ?, ?, ?)", user, encode(password), email, role);
        }

        @GetMapping("/products")
        public List<String> products(@RequestParam(defaultValue = "") String q) {
            if (fixed) return db.queryForList("SELECT name FROM products WHERE name LIKE ?", String.class, "%" + q + "%");
            return db.queryForList("SELECT name FROM products WHERE name LIKE '%" + q + "%'", String.class); // B01
        }

        @GetMapping(value = "/hello", produces = MediaType.TEXT_HTML_VALUE)
        public String hello(@RequestParam String name) {
            return "<h1>Witaj " + (fixed ? HtmlUtils.htmlEscape(name) : name) + "</h1>";                 // B02
        }

        @GetMapping("/orders/{id}")
        public ResponseEntity<Map<String, Object>> order(@PathVariable int id, Authentication auth) {
            List<Map<String, Object>> r = fixed
                ? db.queryForList("SELECT * FROM orders WHERE id = ? AND owner = ?", id, auth.getName())
                : db.queryForList("SELECT * FROM orders WHERE id = ?", id);                             // B03
            return r.isEmpty() ? ResponseEntity.notFound().build() : ResponseEntity.ok(r.get(0));
        }

        @DeleteMapping("/admin/users/{name}")
        public Map<String, Object> deleteUser(@PathVariable String name) {
            return Map.of("usunieto", db.update("DELETE FROM app_users WHERE username = ?", name));       // B04 (reguła w łańcuchu)
        }

        @PutMapping("/me")
        public Map<String, Object> updateMe(@RequestBody Map<String, String> body, Authentication auth) {
            if (body.containsKey("email")) db.update("UPDATE app_users SET email = ? WHERE username = ?", body.get("email"), auth.getName());
            if (!fixed && body.containsKey("role"))
                db.update("UPDATE app_users SET role = ? WHERE username = ?", body.get("role"), auth.getName()); // B05
            return db.queryForMap("SELECT username, email, role FROM app_users WHERE username = ?", auth.getName());
        }

        @PostMapping("/register")
        public Map<String, Object> register(@RequestBody Map<String, String> body) throws Exception {
            store(body.get("username"), body.get("password"), body.getOrDefault("email", ""), "USER");
            return Map.of("ok", true);
        }

        @PostMapping("/login")
        public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, String> body) throws Exception {
            String user = body.get("username"), pass = body.get("password");
            if (fixed && failures.computeIfAbsent(user, k -> new AtomicInteger()).get() >= 5)            // B07
                return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of("blad", "konto czasowo zablokowane"));
            List<String> stored = db.queryForList("SELECT password FROM app_users WHERE username = ?", String.class, user);
            boolean ok = !stored.isEmpty() && (fixed ? bcrypt.matches(pass, stored.get(0)) : stored.get(0).equals(encode(pass)));
            if (!ok) {
                failures.computeIfAbsent(user, k -> new AtomicInteger()).incrementAndGet();
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("blad", "niepoprawne dane"));
            }
            failures.remove(user);
            return ResponseEntity.ok(Map.of("ok", true));
        }

        @GetMapping("/avatar")
        public ResponseEntity<String> avatar(@RequestParam String url) throws Exception {
            URI u = URI.create(url);
            if (fixed && !("https".equals(u.getScheme()) && Set.of("cdn.sklep.test").contains(u.getHost()) && u.getPort() == -1)) // B08
                return ResponseEntity.badRequest().body("niedozwolony adres");
            HttpClient hc = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).followRedirects(HttpClient.Redirect.NEVER).build();
            String body = hc.send(HttpRequest.newBuilder(u).timeout(Duration.ofSeconds(3)).build(), HttpResponse.BodyHandlers.ofString()).body();
            return ResponseEntity.ok(body.substring(0, Math.min(200, body.length())));
        }

        @GetMapping("/invoices")
        public ResponseEntity<String> invoice(@RequestParam String file, Authentication auth) throws Exception {
            Path p = invoices.resolve(file);                                                            // B09
            if (fixed) {
                p = p.normalize();
                if (!p.startsWith(invoices) || !p.getFileName().toString().startsWith(auth.getName() + "-"))
                    return ResponseEntity.status(HttpStatus.NOT_FOUND).body("brak");
            }
            return Files.exists(p) ? ResponseEntity.ok(Files.readString(p)) : ResponseEntity.status(HttpStatus.NOT_FOUND).body("brak");
        }

        @PostMapping(value = "/import", consumes = MediaType.APPLICATION_XML_VALUE)
        public ResponseEntity<String> importXml(@RequestBody String xml) {
            try {
                DocumentBuilderFactory f = DocumentBuilderFactory.newInstance();                        // B10
                if (fixed) {
                    f.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
                    f.setXIncludeAware(false);
                    f.setExpandEntityReferences(false);
                }
                var doc = f.newDocumentBuilder().parse(new InputSource(new StringReader(xml)));
                return ResponseEntity.ok("zaimportowano: " + doc.getElementsByTagName("product").item(0).getTextContent());
            } catch (Exception e) {
                return ResponseEntity.badRequest().body("niepoprawny dokument");
            }
        }

        @GetMapping("/go")
        public ResponseEntity<Void> go(@RequestParam String next) {
            boolean local = next.startsWith("/") && !next.startsWith("//") && !next.contains("\\");
            String target = fixed && !local ? "/" : next;                                               // B11
            return ResponseEntity.status(HttpStatus.FOUND).location(URI.create(target)).build();
        }

        @GetMapping("/report")
        public String report() {
            throw new IllegalStateException("Nie udało się połączyć z jdbc:postgresql://db-prod.internal:5432/sklep"); // B13 (konfiguracja błędów)
        }
    }
}
