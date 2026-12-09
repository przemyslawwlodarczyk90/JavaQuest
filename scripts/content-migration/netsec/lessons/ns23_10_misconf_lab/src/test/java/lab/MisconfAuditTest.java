package lab;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.File;
import java.io.InputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.*;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.TestPropertySource;

/**
 * Osiem kontroli „z zewnątrz” na działającym serwerze — tak jak zrobiłby to skaner lub atakujący.
 * ok = konfiguracja bezpieczna. Wynik: target/misconf-&lt;tryb&gt;.json.
 */
abstract class MisconfAuditTest {
    @LocalServerPort int port;
    final HttpClient hc = HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NEVER).build();
    final List<Map<String, Object>> rows = new ArrayList<>();

    abstract String mode();

    HttpResponse<String> get(String path, String... headers) throws Exception {
        HttpRequest.Builder b = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path));
        for (int i = 0; i < headers.length; i += 2) b.header(headers[i], headers[i + 1]);
        return hc.send(b.build(), HttpResponse.BodyHandlers.ofString());
    }

    void row(String id, String punkt, boolean ok, String dowod) { rows.add(Map.of("id", id, "punkt", punkt, "ok", ok, "dowod", dowod)); }

    static int indexOf(byte[] hay, byte[] needle) {
        outer:
        for (int i = 0; i <= hay.length - needle.length; i++) {
            for (int j = 0; j < needle.length; j++) if (hay[i + j] != needle[j]) continue outer;
            return i;
        }
        return -1;
    }

    @Test
    void audit() throws Exception {
        HttpResponse<String> ok = get("/api/products");
        row("K0", "funkcja aplikacji działa (GET /api/products)", ok.statusCode() == 200, "HTTP " + ok.statusCode());

        HttpResponse<String> env = get("/actuator/env");
        boolean envLeak = env.statusCode() == 200 && env.body().contains("sk_live_lab");
        String prof = env.body().contains("\"activeProfiles\":[\"dev\"]") ? ", aktywny profil dev" : "";
        row("M1", "Actuator /env niedostępny lub bez wartości", !envLeak, "HTTP " + env.statusCode() + (envLeak ? ", widoczny klucz płatności" + prof : ""));

        HttpResponse<InputStream> hd = hc.send(HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/actuator/heapdump")).build(), HttpResponse.BodyHandlers.ofInputStream());
        String hdInfo = "HTTP " + hd.statusCode();
        boolean hdLeak = false;
        if (hd.statusCode() == 200) {
            byte[] dump = hd.body().readAllBytes();
            int idx = indexOf(dump, "sk_live_lab".getBytes(StandardCharsets.UTF_8));
            hdLeak = true;
            hdInfo += ", " + dump.length / 1_000_000 + " MB, klucz płatności w zrzucie: " + (idx >= 0 ? "TAK" : "nie");
        } else hd.body().close();
        row("M2", "Actuator /heapdump niedostępny", !hdLeak, hdInfo);

        HttpResponse<String> h2 = get("/h2-console/");
        boolean h2Open = h2.statusCode() == 200 && h2.body().toLowerCase(Locale.ROOT).contains("h2");
        row("M3", "konsola H2 wyłączona", !h2Open, "HTTP " + h2.statusCode());

        HttpResponse<String> err = get("/api/fail");
        boolean trace = err.body().contains("at lab.") || err.body().contains("\"trace\"");
        boolean msg = err.body().contains("db-prod.internal");
        row("M4", "błąd 500 bez stack trace i szczegółów", !trace && !msg, "HTTP " + err.statusCode() + (trace ? ", stack trace" : "") + (msg ? ", adres bazy w komunikacie" : ""));

        String basic = Base64.getEncoder().encodeToString("admin:admin".getBytes());
        HttpResponse<String> adm = get("/admin/stats", "Authorization", "Basic " + basic);
        row("M5", "domyślne hasło admin/admin nie działa", adm.statusCode() != 200, "HTTP " + adm.statusCode());

        HttpResponse<String> cors = get("/api/products", "Origin", "https://evil.example");
        String acao = cors.headers().firstValue("Access-Control-Allow-Origin").orElse("");
        String acac = cors.headers().firstValue("Access-Control-Allow-Credentials").orElse("");
        row("M6", "CORS nie odbija obcego Origin z credentials", !(acao.equals("https://evil.example") && acac.equals("true")),
                "Allow-Origin: " + (acao.isEmpty() ? "brak" : acao) + ", Allow-Credentials: " + (acac.isEmpty() ? "brak" : acac) + ", HTTP " + cors.statusCode());

        List<String> missing = new ArrayList<>();
        for (String h : List.of("X-Content-Type-Options", "X-Frame-Options", "Cache-Control"))
            if (ok.headers().firstValue(h).isEmpty()) missing.add(h);
        row("M7", "nagłówki bezpieczeństwa obecne", missing.isEmpty(), missing.isEmpty() ? "komplet" : "brak: " + String.join(", ", missing));

        HttpResponse<String> docs = get("/v3/api-docs");
        boolean docsOpen = docs.statusCode() == 200 && docs.body().contains("/admin/stats");
        row("M8", "opis API (OpenAPI/Swagger) niedostępny publicznie", !docsOpen, "HTTP " + docs.statusCode() + (docsOpen ? ", ujawnia /admin/stats i /api/fail" : ""));

        new File("target").mkdirs();
        new ObjectMapper().writerWithDefaultPrettyPrinter().writeValue(new File("target/misconf-" + mode() + ".json"), Map.of("tryb", mode(), "punkty", rows));
    }
}

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@TestPropertySource(properties = {"lab.secure=false", "spring.profiles.active=dev",
        "management.endpoints.web.exposure.include=*", "management.endpoint.env.show-values=ALWAYS",
        "spring.h2.console.enabled=true", "server.error.include-stacktrace=always", "server.error.include-message=always",
        "spring.security.user.name=admin", "spring.security.user.password=admin", "spring.security.user.roles=ADMIN"})
class MisconfPodatnyTest extends MisconfAuditTest {
    String mode() { return "podatny"; }
}

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@TestPropertySource(properties = {"lab.secure=true", "spring.profiles.active=prod",
        "management.endpoints.web.exposure.include=health,info", "management.endpoint.env.show-values=NEVER",
        "spring.h2.console.enabled=false", "server.error.include-stacktrace=never", "server.error.include-message=never",
        "spring.security.user.name=ops", "spring.security.user.password=${random.uuid}", "spring.security.user.roles=ADMIN",
        "springdoc.api-docs.enabled=false", "springdoc.swagger-ui.enabled=false"})
class MisconfBezpiecznyTest extends MisconfAuditTest {
    String mode() { return "bezpieczny"; }
}
