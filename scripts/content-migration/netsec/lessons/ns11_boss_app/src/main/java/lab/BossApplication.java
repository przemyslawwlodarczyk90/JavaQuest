package lab;

import java.util.Map;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Sklep Boss Lab 11/07: lista zamówień (szybka) i raport (1,5 s w bazie), oba przez pulę Hikari. */
@SpringBootApplication
@RestController
public class BossApplication {
    private final JdbcTemplate jdbc;

    BossApplication(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public static void main(String[] args) {
        SpringApplication.run(BossApplication.class, args);
    }

    @GetMapping("/api/orders")
    Map<String, Object> orders() {
        return Map.of("orders", jdbc.queryForObject("select count(*) from orders", Long.class));
    }

    @GetMapping("/api/report")
    Map<String, Object> report() {
        return Map.of("revenue", jdbc.queryForObject("select sum(amount) from orders, pg_sleep(1.5)", Long.class));
    }
}
