package lab;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

/**
 * Ten sam scenariusz ruchu dla obu trybów: zwykli użytkownicy, enumeracja zamówień (25 odmów w kilka sekund),
 * zgadywanie hasła (12 prób z jednego adresu, potem sukces), wstrzyknięcie fałszywego wiersza do logu (CRLF),
 * zła walidacja i zmiana roli przez administratora. Logi trafiają do target/app-&lt;tryb&gt;.*
 */
abstract class TrafficTest {
    @Autowired MockMvc mvc;

    MockHttpServletRequestBuilder from(MockHttpServletRequestBuilder r, String ip) {
        return r.header("X-Forwarded-For", ip).header("User-Agent", "Mozilla/5.0 lab");
    }

    @Test
    void traffic() throws Exception {
        for (int i = 0; i < 15; i++) {
            mvc.perform(from(post("/login").param("user", "alice").param("password", "Kubek-2026!"), "198.51.100.11"));
            mvc.perform(from(get("/api/orders/1").header("X-User", "alice"), "198.51.100.11"));
            mvc.perform(from(get("/api/orders/3").header("X-User", "bob"), "198.51.100.12"));
        }
        mvc.perform(from(get("/api/orders/3").header("X-User", "alice"), "198.51.100.11")); // pojedyncza pomyłka
        for (long id = 100; id < 125; id++) mvc.perform(from(get("/api/orders/" + id).header("X-User", "mallory"), "203.0.113.66"));
        for (int i = 0; i < 12; i++) mvc.perform(from(post("/login").param("user", "bob").param("password", "haslo" + i), "203.0.113.50"));
        mvc.perform(from(post("/login").param("user", "bob").param("password", "Plakat-2026!"), "203.0.113.50"));
        mvc.perform(from(post("/login").param("user", "eve\n2026-12-09T20:00:00.000+01:00  INFO 1 --- [main] lab.app : Login ok user=admin token=sess_forged")
                .param("password", "x"), "203.0.113.77"));
        mvc.perform(from(post("/api/profile").param("email", "<script>alert(1)</script>").header("X-User", "alice"), "198.51.100.11"));
        mvc.perform(from(post("/admin/roles").param("target", "mallory").param("role", "ADMIN").header("X-User", "adam"), "198.51.100.30"));
    }
}

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {"lab.secure=false", "logging.file.name=target/app-podatny.log"})
class PodatnyTrafficTest extends TrafficTest {}

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {"lab.secure=true", "logging.file.name=target/app-bezpieczny.json", "logging.structured.format.file=ecs",
        "logging.structured.ecs.service.name=sklep-api",
        "spring.autoconfigure.exclude=org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration"})
class BezpiecznyTrafficTest extends TrafficTest {}
