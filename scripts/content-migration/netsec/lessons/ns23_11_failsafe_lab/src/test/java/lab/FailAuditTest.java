package lab;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.File;
import java.util.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

/** Testy negatywne ze wstrzykiwaniem awarii. ok = zachowanie bezpieczne. Wynik: target/fail-&lt;tryb&gt;.json */
abstract class FailAuditTest {
    @Autowired MockMvc mvc;
    @Autowired FailApp.Faults f;
    @Autowired FailApp.Bank bank;
    final List<Map<String, Object>> rows = new ArrayList<>();

    abstract String mode();

    MockHttpServletResponse call(MockHttpServletRequestBuilder r) throws Exception { return mvc.perform(r).andReturn().getResponse(); }

    void row(String id, String punkt, boolean ok, String dowod) { rows.add(Map.of("id", id, "punkt", punkt, "ok", ok, "dowod", dowod)); }

    @Test
    void audit() throws Exception {
        // K: funkcje działają, gdy zależności działają
        boolean k = call(get("/docs/1").header("X-User", "alice")).getStatus() == 200
                && call(get("/docs/2").header("X-User", "alice")).getStatus() == 403
                && call(post("/orders").param("amount", "120")).getStatus() == 200
                && call(post("/import").content("a;1\nb;2")).getStatus() == 200;
        bank.reset();
        call(post("/transfer").param("amount", "100"));
        k &= bank.sum() == 1000;
        row("K0", "funkcje działają bez awarii (dokument, zamówienie, import, przelew)", k, k ? "wszystkie OK" : "regresja");

        f.policyDown = true;
        MockHttpServletResponse r1 = call(get("/docs/2").header("X-User", "alice"));
        f.policyDown = false;
        row("F1", "awaria usługi uprawnień → odmowa (fail secure)", r1.getStatus() != 200, "HTTP " + r1.getStatus() + (r1.getStatus() == 200 ? ": " + r1.getContentAsString() + " (cudzy dokument)" : ""));

        f.fraudDown = true;
        MockHttpServletResponse r2 = call(post("/orders").param("amount", "9000"));
        f.fraudDown = false;
        row("F2", "awaria kontroli antyfraudowej → zamówienie wstrzymane", r2.getStatus() != 200, "HTTP " + r2.getStatus() + ": " + r2.getContentAsString());

        MockHttpServletResponse r3 = call(get("/report"));
        String b3 = r3.getContentAsString();
        boolean leak = b3.contains("db-prod.internal") || b3.contains("Raporty2026") || b3.contains("IllegalStateException");
        row("F3", "błąd bez szczegółów wewnętrznych w odpowiedzi", !leak, "HTTP " + r3.getStatus() + (leak ? ": hasło i adres bazy w treści" : ": " + b3.replaceAll(".*\"detail\":\"([^\"]+)\".*", "$1")));

        int before = f.openStreams.get();
        for (int i = 0; i < 200; i++) call(post("/import").content("a;1\nzly wiersz\nc;3"));
        int leaked = f.openStreams.get() - before;
        row("F4", "zasoby zamknięte mimo wyjątku (200 błędnych importów)", leaked == 0, "niezamknięte strumienie: " + leaked);

        bank.reset();
        MockHttpServletResponse r5 = call(post("/transfer").param("amount", "300").param("fail", "true"));
        int sum = bank.sum();
        row("F5", "przelew przerwany w połowie nie gubi pieniędzy", sum == 1000, "HTTP " + r5.getStatus() + ", suma sald po błędzie: " + sum + " (powinno 1000)");

        f.ratesDelayMs = 4000;
        long t0 = System.nanoTime();
        MockHttpServletResponse r6 = call(get("/rates"));
        long ms = (System.nanoTime() - t0) / 1_000_000;
        f.ratesDelayMs = 0;
        row("F6", "wolna zależność nie blokuje wątku dłużej niż limit", ms < 1500, "HTTP " + r6.getStatus() + " po " + ms + " ms (zależność odpowiada po 4000 ms)");

        MockHttpServletResponse r7 = call(post("/import").content("a;1\nzly wiersz"));
        boolean trace = r7.getContentAsString().contains("lab.FailApp");
        row("F7", "nieobsłużony wyjątek: ProblemDetail z traceId, bez stack trace", !trace, "HTTP " + r7.getStatus() + (trace ? ": ramki stosu w odpowiedzi" : ": traceId, bez szczegółów"));

        new File("target").mkdirs();
        new ObjectMapper().writerWithDefaultPrettyPrinter().writeValue(new File("target/fail-" + mode() + ".json"), Map.of("tryb", mode(), "punkty", rows));
    }
}

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {"lab.secure=false", "spring.datasource.url=jdbc:h2:mem:bank1;DB_CLOSE_DELAY=-1"})
class FailPodatnyTest extends FailAuditTest {
    String mode() { return "podatny"; }
}

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {"lab.secure=true", "spring.datasource.url=jdbc:h2:mem:bank2;DB_CLOSE_DELAY=-1"})
class FailBezpiecznyTest extends FailAuditTest {
    String mode() { return "bezpieczny"; }
}
