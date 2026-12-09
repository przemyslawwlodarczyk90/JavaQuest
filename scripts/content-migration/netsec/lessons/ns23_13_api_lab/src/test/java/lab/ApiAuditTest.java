package lab;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.File;
import java.util.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

/** Kontrole CORS, limitów i inwentarza API. ok = zachowanie bezpieczne. Wynik: target/api-&lt;tryb&gt;.json */
abstract class ApiAuditTest {
    @Autowired MockMvc mvc;
    final List<Map<String, Object>> rows = new ArrayList<>();

    abstract String mode();

    MockHttpServletResponse call(MockHttpServletRequestBuilder r, String ip) throws Exception {
        return mvc.perform(r.with(q -> { q.setRemoteAddr(ip); return q; })).andReturn().getResponse();
    }

    void row(String id, String punkt, boolean ok, String dowod) { rows.add(Map.of("id", id, "punkt", punkt, "ok", ok, "dowod", dowod)); }

    String acao(MockHttpServletResponse r) { return Optional.ofNullable(r.getHeader("Access-Control-Allow-Origin")).orElse("brak"); }

    @Test
    void audit() throws Exception {
        MockHttpServletResponse k = call(get("/api/v2/products").header("Origin", "https://sklep.test"), "198.51.100.1");
        row("K0", "front sklepu (https://sklep.test) czyta API", k.getStatus() == 200 && acao(k).equals("https://sklep.test"), "HTTP " + k.getStatus() + ", Allow-Origin: " + acao(k));

        MockHttpServletResponse c1 = call(get("/api/v2/products").header("Origin", "https://sklep.test.evil.example"), "198.51.100.2");
        row("C1", "Origin sklep.test.evil.example odrzucony", !acao(c1).contains("evil"), "Allow-Origin: " + acao(c1) + ", Allow-Credentials: " + c1.getHeader("Access-Control-Allow-Credentials"));

        MockHttpServletResponse c2 = call(get("/api/v2/products").header("Origin", "null"), "198.51.100.3");
        row("C2", "Origin null (iframe sandbox, file://) odrzucony", !acao(c2).equals("null"), "Allow-Origin: " + acao(c2));

        MockHttpServletResponse c3 = call(options("/api/v2/reviews/7").header("Origin", "https://evilsklep.test").header("Access-Control-Request-Method", "DELETE"), "198.51.100.4");
        row("C3", "preflight DELETE z obcej domeny odrzucony", c3.getStatus() != 200 || acao(c3).equals("brak"), "HTTP " + c3.getStatus() + ", Allow-Origin: " + acao(c3) + ", Allow-Methods: " + c3.getHeader("Access-Control-Allow-Methods"));

        MockHttpServletResponse c4 = call(get("/api/v2/products"), "203.0.113.9");
        row("C4", "żądanie bez Origin (curl, serwer) — CORS go nie dotyczy", c4.getStatus() == 200 && acao(c4).equals("brak"),
                "HTTP " + c4.getStatus() + ", Allow-Origin: " + acao(c4) + " — dane zwrócone; CORS nie jest autoryzacją");

        int ok401 = 0, r429 = 0;
        String retry = "";
        for (int i = 0; i < 100; i++) {
            MockHttpServletResponse r = call(post("/login").param("user", "alice").param("password", "zgaduje" + i), "203.0.113.50");
            if (r.getStatus() == 401) ok401++;
            if (r.getStatus() == 429) { r429++; if (retry.isEmpty()) retry = r.getHeader("Retry-After"); }
        }
        row("L1", "100 prób logowania z jednego adresu ograniczone", r429 > 0, "sprawdzone hasła: " + ok401 + ", odrzucone 429: " + r429 + (retry.isEmpty() ? "" : ", Retry-After: " + retry + " s"));

        int api429 = 0;
        for (int i = 0; i < 80; i++) if (call(get("/api/v2/products"), "203.0.113.60").getStatus() == 429) api429++;
        row("L2", "80 żądań API w chwilę z jednego adresu ograniczone (60/min)", api429 > 0, "odrzucone 429: " + api429 + " z 80");

        MockHttpServletResponse p = call(get("/api/v2/products").param("size", "100000"), "198.51.100.5");
        int items = new ObjectMapper().readTree(p.getContentAsString()).get("items").size();
        row("L3", "size=100000 przycięte do maksimum strony", items <= 100, "zwrócono " + items + " pozycji, " + p.getContentAsByteArray().length / 1024 + " KB");

        String big = "{\"text\":\"" + "x".repeat(5_000_000) + "\"}";
        MockHttpServletResponse b = call(post("/api/v2/reviews").contentType(MediaType.APPLICATION_JSON).content(big), "198.51.100.6");
        row("L4", "treść 5 MB odrzucona (413)", b.getStatus() == 413, "HTTP " + b.getStatus() + (b.getStatus() == 200 ? ": " + b.getContentAsString() : ""));

        MockHttpServletResponse v1 = call(get("/api/v1/customers"), "198.51.100.7");
        row("I1", "stara wersja /api/v1 wycofana", v1.getStatus() != 200, "HTTP " + v1.getStatus() + (v1.getStatus() == 200 ? ": " + v1.getContentAsString() : ""));

        new File("target").mkdirs();
        new ObjectMapper().writerWithDefaultPrettyPrinter().writeValue(new File("target/api-" + mode() + ".json"), Map.of("tryb", mode(), "punkty", rows));
    }
}

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = "lab.secure=false")
class ApiPodatnyTest extends ApiAuditTest {
    String mode() { return "podatny"; }
}

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = "lab.secure=true")
class ApiBezpiecznyTest extends ApiAuditTest {
    String mode() { return "bezpieczny"; }
}
