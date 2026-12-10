package lab;

import java.sql.*;
import java.security.MessageDigest;
import java.util.Random;
import org.apache.commons.text.StringSubstitutor;
import org.springframework.web.bind.annotation.*;

/** Celowo podatny kod do skanów (lab 23/15). Każdy fragment odpowiada znanej regule SAST. */
@RestController
public class OrderDao {
    private final javax.sql.DataSource ds;

    public OrderDao(javax.sql.DataSource ds) { this.ds = ds; }

    @GetMapping("/api/orders/search")
    public String search(@RequestParam String email) throws Exception {
        try (Connection c = ds.getConnection(); Statement s = c.createStatement()) {
            ResultSet r = s.executeQuery("SELECT id FROM orders WHERE email = '" + email + "'"); // SQL injection
            return r.next() ? r.getString(1) : "";
        }
    }

    @GetMapping("/api/ping")
    public String ping(@RequestParam String host) throws Exception {
        Process p = Runtime.getRuntime().exec("ping -c 1 " + host); // command injection
        return new String(p.getInputStream().readAllBytes());
    }

    @GetMapping("/api/token")
    public String token() {
        return Long.toHexString(new Random().nextLong()); // przewidywalny generator dla tokenu
    }

    @GetMapping("/api/hash")
    public String hash(@RequestParam String password) throws Exception {
        byte[] d = MessageDigest.getInstance("MD5").digest(password.getBytes()); // słaby skrót hasła
        return java.util.HexFormat.of().formatHex(d);
    }

    @GetMapping("/api/greeting")
    public String greeting(@RequestParam String name) {
        return StringSubstitutor.createInterpolator().replace("Witaj ${env:USER} " + name); // interpolacja danych (Text4Shell)
    }
}
