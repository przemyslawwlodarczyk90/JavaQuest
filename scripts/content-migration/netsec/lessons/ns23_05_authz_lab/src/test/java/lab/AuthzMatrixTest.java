package lab;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;

import ch.qos.logback.classic.Logger;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.read.ListAppender;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.File;
import java.util.*;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestInstance;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

/**
 * Macierz autoryzacji: każdy endpoint × każdy użytkownik, z oczekiwaniem zapisanym jawnie. Ten sam zestaw uruchamiany
 * dla trybu podatnego i bezpiecznego; wynik trafia do target/authz-&lt;tryb&gt;.json (czyta go generator lekcji).
 * Testy nie przerywają się na naruszeniach — mierzą je (lab); w projekcie asercja byłaby „0 naruszeń”.
 */
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
abstract class AuthzMatrixTest {
    static final List<String> USERS = List.of("anon", "alice", "bob", "sue", "adam");
    record Case(String method, String path, String body, Set<String> allowed, String opis) {}

    static final List<Case> CASES = List.of(
            new Case("GET", "/api/orders/1", null, Set.of("alice", "sue", "adam"), "odczyt zamówienia alice"),
            new Case("GET", "/api/orders/3", null, Set.of("bob", "sue", "adam"), "odczyt zamówienia bob"),
            new Case("PATCH", "/api/orders/1", "{\"note\":\"prosze o fakture\"}", Set.of("alice", "sue", "adam"), "notatka do zamówienia alice"),
            new Case("DELETE", "/api/orders/2", null, Set.of("adam"), "usunięcie zamówienia"),
            new Case("POST", "/api/orders/3/refund", null, Set.of("sue", "adam"), "zwrot pieniędzy"),
            new Case("GET", "/api/customers/alice", null, Set.of("alice", "sue", "adam"), "profil alice"),
            new Case("GET", "/api/admin/customers", null, Set.of("adam"), "lista klientów (admin)"));

    @Autowired MockMvc mvc;
    @Autowired ShopApp.Store store;
    final List<Map<String, Object>> rows = new ArrayList<>();
    final Map<String, Object> special = new LinkedHashMap<>();
    ListAppender<ILoggingEvent> audit;

    abstract String mode();

    @BeforeAll
    void attach() {
        audit = new ListAppender<>();
        audit.start();
        ((Logger) LoggerFactory.getLogger("lab.audit")).addAppender(audit);
    }

    MockHttpServletResponse call(String user, String method, String path, String body) throws Exception {
        MockHttpServletRequestBuilder r = request(HttpMethod.valueOf(method), path);
        if (body != null) r.contentType(MediaType.APPLICATION_JSON).content(body);
        if (!user.equals("anon")) r.with(httpBasic(user, "pw"));
        return mvc.perform(r).andReturn().getResponse();
    }

    @Test
    void matrix() throws Exception {
        for (Case c : CASES) {
            for (String u : USERS) {
                store.reset();
                int st = call(u, c.method(), c.path(), c.body()).getStatus();
                boolean got = st >= 200 && st < 300, exp = c.allowed().contains(u);
                rows.add(Map.of("endpoint", c.method() + " " + c.path(), "opis", c.opis(), "uzytkownik", u, "status", st,
                        "oczekiwane", exp, "dozwolone", got, "naruszenie", got && !exp, "regresja", !got && exp));
            }
        }
    }

    @Test
    void special() throws Exception {
        store.reset();
        String list = call("alice", "GET", "/api/orders?owner=bob", null).getContentAsString();
        special.put("lista_cudzych", list.contains("\"id\":3"));
        store.reset();
        call("alice", "PATCH", "/api/orders/1", "{\"total\":0.01,\"status\":\"REFUNDED\",\"note\":\"x\"}");
        String after = call("alice", "GET", "/api/orders/1", null).getContentAsString();
        special.put("mass_assignment", after.contains("0.01"));
        special.put("po_patch", after);
        String prof = call("alice", "GET", "/api/customers/alice", null).getContentAsString();
        special.put("hash_w_profilu", prof.contains("passwordHash"));
        special.put("profil", prof);
        int own = call("alice", "GET", "/api/orders/3", null).getStatus(), none = call("alice", "GET", "/api/orders/999", null).getStatus();
        special.put("cudze_vs_nieistniejace", own + " vs " + none);
        special.put("enumeracja_mozliwa", own != none);
    }

    @AfterAll
    void dump() throws Exception {
        Map<String, Integer> kinds = new TreeMap<>();
        for (ILoggingEvent e : audit.list) kinds.merge(e.getFormattedMessage().split(" ")[1], 1, Integer::sum);
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("tryb", mode());
        out.put("wiersze", rows);
        out.put("specjalne", special);
        out.put("log_odmowy", kinds);
        out.put("log_przyklady", audit.list.stream().map(ILoggingEvent::getFormattedMessage).distinct().limit(6).toList());
        new File("target").mkdirs();
        new ObjectMapper().writerWithDefaultPrettyPrinter().writeValue(new File("target/authz-" + mode() + ".json"), out);
    }
}

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = "lab.secure=false")
class PodatnyTest extends AuthzMatrixTest {
    String mode() { return "podatny"; }
}

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = "lab.secure=true")
class BezpiecznyTest extends AuthzMatrixTest {
    String mode() { return "bezpieczny"; }
}
