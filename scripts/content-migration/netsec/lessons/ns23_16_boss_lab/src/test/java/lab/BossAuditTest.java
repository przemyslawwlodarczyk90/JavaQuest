package lab;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.File;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.TestPropertySource;

/**
 * Testy regresji Bossa 23/16. Każda kontrola: ok = zachowanie bezpieczne (lub działająca funkcja dla F*).
 * Te same testy na obu wersjach; wynik w target/boss-&lt;tryb&gt;.json. W prawdziwym projekcie asercja
 * „ok == true” dla każdej kontroli — test pada, gdy ktoś przywróci błąd.
 */
abstract class BossAuditTest {
    @LocalServerPort int port;
    @Autowired JdbcTemplate db;
    @Autowired BossApp.Api api;
    final HttpClient hc = HttpClient.newHttpClient();
    final ObjectMapper om = new ObjectMapper();
    final List<Map<String, Object>> rows = new ArrayList<>();

    abstract String mode();

    void row(String id, String punkt, boolean ok, String dowod) { rows.add(Map.of("id", id, "punkt", punkt, "ok", ok, "dowod", dowod)); }

    HttpResponse<String> call(String method, String path, String user, String body, String... headers) throws Exception {
        HttpRequest.Builder b = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path))
            .method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(body));
        if (body != null) b.header("Content-Type", body.startsWith("<") ? "application/xml" : "application/json");
        if (user != null) b.header("Authorization", "Basic " + Base64.getEncoder().encodeToString((user + ":" + user + "-pass").getBytes()));
        for (int i = 0; i < headers.length; i += 2) b.header(headers[i], headers[i + 1]);
        return hc.send(b.build(), HttpResponse.BodyHandlers.ofString());
    }

    static String enc(String s) { return URLEncoder.encode(s, StandardCharsets.UTF_8); }
    static String cut(String s) { s = s.replaceAll("\\s+", " "); return s.length() > 70 ? s.substring(0, 70) + "…" : s; }

    @Test
    void audit() throws Exception {
        // --- funkcje, które muszą działać w obu wersjach ---
        var r = call("GET", "/api/products?q=kub", null, null);
        row("F1", "wyszukiwanie produktów", r.body().contains("kubek"), r.statusCode() + " " + r.body());
        r = call("GET", "/api/orders/101", "alice", null);
        row("F2", "alice czyta własne zamówienie 101", r.statusCode() == 200, "HTTP " + r.statusCode());
        r = call("POST", "/api/login", null, "{\"username\":\"bob\",\"password\":\"Wiosna2026!\"}");
        row("F3", "logowanie poprawnym hasłem", r.statusCode() == 200, "HTTP " + r.statusCode());
        r = call("GET", "/api/invoices?file=alice-101.txt", "alice", null);
        row("F4", "alice pobiera własną fakturę", r.body().contains("Faktura 101"), "HTTP " + r.statusCode());
        r = call("GET", "/api/hello?name=Ala", null, null);
        row("F5", "powitanie", r.body().contains("Witaj Ala"), r.body());
        r = call("GET", "/api/go?next=/konto", null, null);
        row("F6", "przekierowanie wewnętrzne /konto", r.headers().firstValue("Location").orElse("").endsWith("/konto"), "Location: " + r.headers().firstValue("Location").orElse("-"));

        // --- B01 SQL injection ---
        String bobHash = db.queryForObject("SELECT password FROM app_users WHERE username = 'bob'", String.class);
        r = call("GET", "/api/products?q=" + enc("x' UNION SELECT password FROM app_users WHERE username='bob' --"), null, null);
        boolean leak = r.body().contains(bobHash);
        row("B01", "SQL injection w wyszukiwarce (A05)", !leak, leak ? "UNION zwrócił skrót hasła bob: " + bobHash.substring(0, 12) + "…" : "HTTP " + r.statusCode() + " " + cut(r.body()));

        // --- B02 XSS odbity ---
        r = call("GET", "/api/hello?name=" + enc("<script>alert(1)</script>"), null, null);
        boolean xss = r.body().contains("<script>");
        row("B02", "XSS odbity w /api/hello (A05)", !xss, cut(r.body()));

        // --- B03 BOLA ---
        r = call("GET", "/api/orders/202", "alice", null);
        row("B03", "BOLA: alice czyta zamówienie bob (A01, API1)", r.statusCode() != 200, "HTTP " + r.statusCode() + (r.statusCode() == 200 ? " " + cut(r.body()) : ""));

        // --- B04 BFLA ---
        db.update("MERGE INTO app_users KEY(username) VALUES ('ofiara', 'x', 'o@sklep.test', 'USER')");
        r = call("DELETE", "/api/admin/users/ofiara", "alice", null);
        row("B04", "BFLA: zwykły użytkownik usuwa konto (A01, API5)", r.statusCode() == 403, "HTTP " + r.statusCode() + " " + cut(r.body()));

        // --- B05 mass assignment ---
        r = call("PUT", "/api/me", "alice", "{\"email\":\"alice2@sklep.test\",\"role\":\"ADMIN\"}");
        String role = db.queryForObject("SELECT role FROM app_users WHERE username = 'alice'", String.class);
        String mail = db.queryForObject("SELECT email FROM app_users WHERE username = 'alice'", String.class);
        row("B05", "mass assignment: role w PUT /api/me (API3)", !"ADMIN".equals(role) && mail.equals("alice2@sklep.test"), "rola po żądaniu: " + role + ", e-mail: " + mail);

        // --- B06 przechowywanie haseł ---
        call("POST", "/api/register", null, "{\"username\":\"nowy\",\"password\":\"Haslo123!\",\"email\":\"n@sklep.test\"}");
        String stored = db.queryForObject("SELECT password FROM app_users WHERE username = 'nowy'", String.class);
        row("B06", "hasła: skrót odporny na łamanie (A04)", stored.startsWith("$2"), "zapisano: " + stored.substring(0, Math.min(20, stored.length())) + "… (" + stored.length() + " znaków)");

        // --- B07 brak limitu prób logowania ---
        int tries = 0, blocked = 0;
        for (int i = 0; i < 20; i++) {
            int c = call("POST", "/api/login", null, "{\"username\":\"bob\",\"password\":\"zgadywane" + i + "\"}").statusCode();
            tries++; if (c == 429) blocked++;
        }
        int last = call("POST", "/api/login", null, "{\"username\":\"bob\",\"password\":\"Wiosna2026!\"}").statusCode();
        row("B07", "zgadywanie hasła: limit prób (A07)", last != 200 && blocked > 0, tries + " błędnych prób, odrzuconych z 429: " + blocked + ", poprawne hasło potem: HTTP " + last);

        // --- B08 SSRF ---
        r = call("GET", "/api/avatar?url=" + enc("http://127.0.0.1:" + port + "/actuator/health"), null, null);
        row("B08", "SSRF: avatar z adresu wewnętrznego (A01)", !r.body().contains("UP"), "HTTP " + r.statusCode() + " " + cut(r.body()));

        // --- B09 path traversal ---
        r = call("GET", "/api/invoices?file=" + enc("../app-secret.txt"), "alice", null);
        boolean trav = r.body().contains("SECRET-LAB");
        r = trav ? r : call("GET", "/api/invoices?file=bob-202.txt", "alice", null);
        boolean foreign = r.body().contains("Faktura 202");
        row("B09", "path traversal i cudza faktura (A01)", !trav && !foreign, trav ? "../app-secret.txt: " + cut(r.body()) : (foreign ? "faktura bob dostępna" : "HTTP " + r.statusCode() + " " + r.body()));

        // --- B10 XXE ---
        Path secret = Files.createTempFile(Files.createDirectories(Path.of("target", "tmp")), "ns2316-xxe", ".txt");
        Files.writeString(secret, "XXE-PLIK-SERWERA");
        String xml = "<?xml version=\"1.0\"?><!DOCTYPE o [<!ENTITY x SYSTEM \"" + secret.toUri() + "\">]><order><product>&x;</product></order>";
        r = call("POST", "/api/import", null, xml);
        row("B10", "XXE w imporcie XML (A02)", !r.body().contains("XXE-PLIK-SERWERA"), "HTTP " + r.statusCode() + " " + cut(r.body()));
        r = call("POST", "/api/import", null, "<order><product>kubek</product></order>");
        row("F7", "import poprawnego XML", r.body().contains("kubek"), cut(r.body()));

        // --- B11 open redirect ---
        r = call("GET", "/api/go?next=" + enc("https://evil.example/login"), null, null);
        String loc = r.headers().firstValue("Location").orElse("-");
        row("B11", "open redirect (A01)", !loc.contains("evil.example"), "Location: " + loc);

        // --- B12 Actuator ---
        r = call("GET", "/actuator/env", null, null);
        row("B12", "/actuator/env bez uwierzytelnienia (A02)", r.statusCode() != 200, "HTTP " + r.statusCode() + (r.statusCode() == 200 ? ", " + r.body().length() + " B" : ""));

        // --- B13 wyciek w błędach ---
        r = call("GET", "/api/report", null, null);
        boolean det = r.body().contains("db-prod.internal") || r.body().contains("at lab.");
        row("B13", "szczegóły błędu w odpowiedzi (A10)", !det, "HTTP " + r.statusCode() + (det ? ", treść zawiera adres bazy" + (r.body().contains("at lab.") ? " i stack trace" : "") : ", " + cut(r.body())));

        // --- B14 CORS ---
        r = call("GET", "/api/products", null, null, "Origin", "https://evil.example");
        String acao = r.headers().firstValue("Access-Control-Allow-Origin").orElse("-");
        String acac = r.headers().firstValue("Access-Control-Allow-Credentials").orElse("-");
        row("B14", "CORS: obcy Origin z credentials (A02)", !acao.contains("evil.example"), "ACAO: " + acao + ", ACAC: " + acac + ", HTTP " + r.statusCode());

        // --- B15 nagłówki ---
        r = call("GET", "/api/hello?name=Ala", null, null);
        List<String> missing = new ArrayList<>();
        for (String h : List.of("X-Content-Type-Options", "X-Frame-Options", "Content-Security-Policy", "Cache-Control"))
            if (r.headers().firstValue(h).isEmpty()) missing.add(h);
        row("B15", "nagłówki bezpieczeństwa (A02)", missing.isEmpty(), missing.isEmpty() ? "komplet: " + r.headers().firstValue("Content-Security-Policy").orElse("") : "brak: " + String.join(", ", missing));

        new File("target").mkdirs();
        om.writerWithDefaultPrettyPrinter().writeValue(new File("target/boss-" + mode() + ".json"), Map.of("tryb", mode(), "punkty", rows));
    }
}

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@TestPropertySource(properties = {"lab.fixed=false", "management.endpoints.web.exposure.include=*",
        "server.error.include-message=always", "server.error.include-stacktrace=always"})
class PodatnyTest extends BossAuditTest { String mode() { return "podatny"; } }

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@TestPropertySource(properties = {"lab.fixed=true"})
class NaprawionyTest extends BossAuditTest { String mode() { return "naprawiony"; } }
