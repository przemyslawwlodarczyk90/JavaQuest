package lab;

import java.net.InetAddress;
import java.security.SecureRandom;
import java.sql.*;
import java.util.HexFormat;
import java.util.regex.Pattern;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

/** Wersja po poprawkach (lab 23/15): te same funkcje, bez znalezisk SAST. */
@RestController
public class OrderDao {
    private static final Pattern HOST = Pattern.compile("^[a-z0-9.-]{1,253}$");
    private static final SecureRandom RNG = new SecureRandom();
    private static final BCryptPasswordEncoder BCRYPT = new BCryptPasswordEncoder(12);
    private final javax.sql.DataSource ds;

    public OrderDao(javax.sql.DataSource ds) { this.ds = ds; }

    @GetMapping("/api/orders/search")
    public String search(@RequestParam String email) throws Exception {
        try (Connection c = ds.getConnection();
             PreparedStatement s = c.prepareStatement("SELECT id FROM orders WHERE email = ?")) {
            s.setString(1, email);                                  // parametr zamiast sklejania
            try (ResultSet r = s.executeQuery()) { return r.next() ? r.getString(1) : ""; }
        }
    }

    @GetMapping("/api/ping")
    public String ping(@RequestParam String host) throws Exception {
        if (!HOST.matcher(host).matches()) return "niepoprawna nazwa";    // allow-lista znaków
        return InetAddress.getByName(host).isReachable(1000) ? "ok" : "brak"; // bez powłoki i procesu
    }

    @GetMapping("/api/token")
    public String token() {
        byte[] b = new byte[16];
        RNG.nextBytes(b);                                           // CSPRNG
        return HexFormat.of().formatHex(b);
    }

    @GetMapping("/api/hash")
    public String hash(@RequestParam String password) {
        return BCRYPT.encode(password);                              // funkcja do haseł, z solą i kosztem
    }

    @GetMapping("/api/greeting")
    public String greeting(@RequestParam String name) {
        return "Witaj " + name.replaceAll("[^\\p{L}\\p{N} .-]", ""); // bez interpolacji wyrażeń
    }
}
