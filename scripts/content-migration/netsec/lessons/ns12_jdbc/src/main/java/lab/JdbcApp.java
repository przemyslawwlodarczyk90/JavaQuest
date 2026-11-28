package lab;

import java.net.http.HttpClient;
import java.time.Duration;
import java.util.Map;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;

/** Lab 12/11: /order-bad trzyma transakcję (i połączenie z puli) podczas wywołania HTTP; /order-good woła partnera poza transakcją. */
@SpringBootApplication
@RestController
public class JdbcApp {
    final Orders orders;
    final JdbcTemplate jdbc;

    JdbcApp(Orders orders, JdbcTemplate jdbc) { this.orders = orders; this.jdbc = jdbc; }

    public static void main(String[] a) { SpringApplication.run(JdbcApp.class, a); }

    @GetMapping("/quick")
    ResponseEntity<String> quick() {
        try { return ResponseEntity.ok("count=" + jdbc.queryForObject("select count(*) from orders", Long.class)); }
        catch (Exception e) { return ResponseEntity.status(503).body(rootMessage(e)); }
    }

    @PostMapping("/order-bad")
    ResponseEntity<String> bad() {
        try { return ResponseEntity.ok(orders.placeBad()); } catch (Exception e) { return ResponseEntity.status(503).body(rootMessage(e)); }
    }

    @PostMapping("/order-good")
    ResponseEntity<String> good() {
        try { return ResponseEntity.ok(orders.placeGood()); } catch (Exception e) { return ResponseEntity.status(503).body(rootMessage(e)); }
    }

    @GetMapping("/slowq")
    ResponseEntity<String> slow(@RequestParam double s) {
        try { return ResponseEntity.ok(String.valueOf(jdbc.queryForObject("select 1 from pg_sleep(?)", Integer.class, s))); }
        catch (Exception e) { return ResponseEntity.status(503).body(rootMessage(e)); }
    }

    static String rootMessage(Throwable e) {
        Throwable r = e;
        while (r.getCause() != null) r = r.getCause();
        String top = e.getClass().getSimpleName();
        return top + (r != e ? " ← " + r.getClass().getSimpleName() : "") + ": " + String.valueOf(r.getMessage()).split("\n")[0];
    }

    @Service
    public static class Orders {
        final JdbcTemplate jdbc;
        final RestClient partner;
        final Orders self;

        Orders(JdbcTemplate jdbc, @org.springframework.context.annotation.Lazy Orders self) {
            this.jdbc = jdbc; this.self = self;
            var f = new JdkClientHttpRequestFactory(HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).connectTimeout(Duration.ofSeconds(1)).build());
            f.setReadTimeout(Duration.ofSeconds(15));
            partner = RestClient.builder().baseUrl("http://wm:8080").requestFactory(f).build();
        }

        /** BŁĄD: insert, potem wywołanie płatności (2 s) — połączenie i blokady trzymane przez cały czas. */
        @Transactional
        public String placeBad() {
            Long id = jdbc.queryForObject("insert into orders(status) values ('NEW') returning id", Long.class);
            String pay = partner.post().uri("/pay").retrieve().body(String.class);
            jdbc.update("update orders set status = 'PAID' where id = ?", id);
            return "order " + id + " " + pay;
        }

        /** POPRAWNIE: krótka transakcja, wywołanie HTTP poza nią, druga krótka transakcja. */
        public String placeGood() {
            Long id = self.insertNew();
            String pay = partner.post().uri("/pay").retrieve().body(String.class);
            self.markPaid(id);
            return "order " + id + " " + pay;
        }

        @Transactional public Long insertNew() { return jdbc.queryForObject("insert into orders(status) values ('NEW') returning id", Long.class); }
        @Transactional public void markPaid(Long id) { jdbc.update("update orders set status = 'PAID' where id = ?", id); }
    }
}
