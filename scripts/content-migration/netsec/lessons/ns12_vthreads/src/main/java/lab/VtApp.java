package lab;

import java.net.http.HttpClient;
import java.time.Duration;
import java.util.Map;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;

/** Lab 12/10: /io (HTTP do partnera, 1 s), /db (pg_sleep 0,2 s przez pulę Hikari 10), /cpu (stała porcja obliczeń), /thread. */
@SpringBootApplication
@RestController
public class VtApp {
    final JdbcTemplate jdbc;
    final RestClient rc;

    VtApp(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
        var f = new JdkClientHttpRequestFactory(HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).connectTimeout(Duration.ofSeconds(2)).build());
        f.setReadTimeout(Duration.ofSeconds(10));
        rc = RestClient.builder().baseUrl("http://wm:8080").requestFactory(f).build();
    }

    public static void main(String[] a) { SpringApplication.run(VtApp.class, a); }

    @GetMapping("/thread")
    Map<String, Object> thread() { Thread t = Thread.currentThread(); return Map.of("virtual", t.isVirtual(), "name", t.toString()); }

    @GetMapping("/io")
    String io() { return rc.get().uri("/slow").retrieve().body(String.class); }

    @GetMapping("/db")
    String db() { return String.valueOf(jdbc.queryForObject("select 1 from pg_sleep(0.2)", Integer.class)); }

    @GetMapping("/cpu")
    String cpu() {
        long x = 0;                                                // stała ilość pracy (nie „do upływu czasu”)
        for (int i = 0; i < 60_000_000; i++) x = x * 31 + (i ^ (x >>> 7));
        return String.valueOf(x & 7);
    }
}
