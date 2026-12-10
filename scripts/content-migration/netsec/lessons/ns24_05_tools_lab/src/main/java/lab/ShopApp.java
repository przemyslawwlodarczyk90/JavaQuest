package lab;

import java.io.StringReader;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.*;
import javax.xml.parsers.DocumentBuilderFactory;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.xml.sax.InputSource;

/**
 * Lab 24/05: sklep z 12 znanymi błędami [V1]–[V12] i 5 bezpiecznymi konstrukcjami, które wyglądają podejrzanie [S1]–[S5].
 * Znacznik stoi w linii „ujścia” (sink) — driver labu przypisuje do niego znaleziska narzędzi.
 */
@SpringBootApplication
public class ShopApp {
    public static void main(String[] args) { SpringApplication.run(ShopApp.class, args); }

    @RestController
    public static class Api {
        static final String PAYMENT_KEY = "pk_live_51LabSklepXyZ9QwErTy7UiOp"; // [V11] sekret w kodzie
        static final Set<String> SORT = Set.of("name", "price");
        final JdbcTemplate db;
        final TenantRepository tenants;
        final Path files = Path.of(System.getProperty("java.io.tmpdir"), "ns2405-files");

        Api(JdbcTemplate db, TenantRepository tenants) throws Exception {
            this.db = db;
            this.tenants = tenants;
            Files.createDirectories(files);
            Files.writeString(files.resolve("regulamin.txt"), "Regulamin sklepu");
        }

        @GetMapping(value = "/", produces = MediaType.TEXT_HTML_VALUE)
        public String index() {
            return "<html><body><h1>Sklep</h1><ul>"
                + "<li><a href='/search?q=kubek'>szukaj</a></li><li><a href='/sorted?col=name'>sortuj</a></li>"
                + "<li><a href='/sorted-safe?col=price'>sortuj bezpiecznie</a></li><li><a href='/hello?name=Ala'>powitanie</a></li>"
                + "<li><a href='/file?name=regulamin.txt'>regulamin</a></li><li><a href='/ping?host=localhost'>ping</a></li>"
                + "<li><a href='/go?next=/'>dalej</a></li><li><a href='/token'>token</a></li><li><a href='/orders?tenant=1'>zamówienia</a></li>"
                + "</ul><form action='/search' method='get'><input name='q' value='kubek'><input type='submit'></form></body></html>";
        }

        @GetMapping("/search")
        public List<String> search(@RequestParam String q) {
            return db.queryForList("SELECT name FROM products WHERE name LIKE '%" + q + "%'", String.class); // [V1] SQL injection
        }

        @GetMapping("/sorted")
        public List<String> sorted(@RequestParam String col) {
            return db.queryForList("SELECT name FROM products ORDER BY " + col, String.class); // [V2] SQL injection w ORDER BY
        }

        @GetMapping("/sorted-safe")
        public List<String> sortedSafe(@RequestParam String col) {
            String c = SORT.contains(col) ? col : "name";
            return db.queryForList("SELECT name FROM products ORDER BY " + c, String.class); // [S1] sklejanie, ale z allow-listy
        }

        @GetMapping(value = "/hello", produces = MediaType.TEXT_HTML_VALUE)
        public String hello(@RequestParam String name) {
            return "<h1>Witaj " + name + "</h1>"; // [V3] XSS odbity
        }

        @GetMapping("/file")
        public String file(@RequestParam String name) throws Exception {
            return Files.readString(files.resolve(name)); // [V4] path traversal
        }

        @GetMapping("/terms")
        public String terms() throws Exception {
            return Files.readString(files.resolve("regulamin.txt")); // [S2] stała ścieżka
        }

        @GetMapping("/ping")
        public String ping(@RequestParam String host) throws Exception {
            Process p = Runtime.getRuntime().exec(new String[]{"sh", "-c", "nslookup " + host}); // [V5] command injection
            return new String(p.getInputStream().readAllBytes());
        }

        @GetMapping("/uptime")
        public String uptime() throws Exception {
            Process p = Runtime.getRuntime().exec(new String[]{"uptime"}); // [S3] stałe polecenie
            return new String(p.getInputStream().readAllBytes());
        }

        @GetMapping("/fetch")
        public String fetch(@RequestParam String url) throws Exception {
            HttpClient hc = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build();
            return hc.send(HttpRequest.newBuilder(URI.create(url)).build(), HttpResponse.BodyHandlers.ofString()).body(); // [V6] SSRF
        }

        @GetMapping("/go")
        public ResponseEntity<Void> go(@RequestParam String next) {
            return ResponseEntity.status(HttpStatus.FOUND).location(URI.create(next)).build(); // [V7] open redirect
        }

        @PostMapping("/register")
        public String register(@RequestParam String password) throws Exception {
            byte[] h = MessageDigest.getInstance("MD5").digest(password.getBytes()); // [V8] MD5 dla hasła
            db.update("INSERT INTO users(hash) VALUES (?)", HexFormat.of().formatHex(h));
            return "ok";
        }

        @GetMapping("/etag")
        public String etag() throws Exception {
            byte[] h = MessageDigest.getInstance("MD5").digest("katalog-publiczny".getBytes()); // [S4] MD5 jako ETag treści publicznej
            return HexFormat.of().formatHex(h);
        }

        @GetMapping("/token")
        public String token() {
            return Long.toHexString(new Random().nextLong()); // [V9] przewidywalny token
        }

        @GetMapping("/recommend")
        public List<String> recommend() {
            List<String> p = new ArrayList<>(List.of("kubek", "plecak", "koszulka"));
            Collections.shuffle(p, new Random()); // [S5] losowość niezwiązana z bezpieczeństwem
            return p;
        }

        @PostMapping(value = "/import", consumes = MediaType.APPLICATION_XML_VALUE)
        public String importXml(@RequestBody String xml) throws Exception {
            var doc = DocumentBuilderFactory.newInstance().newDocumentBuilder().parse(new InputSource(new StringReader(xml))); // [V10] XXE
            return doc.getDocumentElement().getTextContent();
        }

        @GetMapping("/orders")
        public List<Map<String, Object>> orders(@RequestParam int tenant) {
            return tenants.findAllUnscoped(); // [V12] błąd projektu: zapytanie bez filtra najemcy
        }
    }

    @org.springframework.stereotype.Repository
    public static class TenantRepository {
        final JdbcTemplate db;
        TenantRepository(JdbcTemplate db) { this.db = db; }
        /** Tylko do zadań administracyjnych — nigdy z kontrolera (zasada projektu). */
        public List<Map<String, Object>> findAllUnscoped() { return db.queryForList("SELECT * FROM orders"); }
        public List<Map<String, Object>> findForTenant(int t) { return db.queryForList("SELECT * FROM orders WHERE tenant = ?", t); }
    }
}
