package lab;

import jakarta.servlet.http.HttpServletRequest;
import java.net.URI;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

/** Aplikacja laboratoriów _ns_11: pokazuje, jak widzi żądanie za proxy, i pozwala symulować wolne odpowiedzi. */
@SpringBootApplication
@RestController
public class ProxyLabApplication {
    private static final String INSTANCE = System.getenv().getOrDefault("INSTANCE", "app");
    private static final long EXTRA_MS = Long.parseLong(System.getenv().getOrDefault("EXTRA_MS", "0"));
    private final AtomicLong served = new AtomicLong();
    private final AtomicLong inFlight = new AtomicLong();

    public static void main(String[] args) {
        SpringApplication.run(ProxyLabApplication.class, args);
    }

    @GetMapping("/whoami")
    Map<String, Object> whoami(HttpServletRequest r) {
        var m = new LinkedHashMap<String, Object>();
        m.put("instance", INSTANCE);
        m.put("scheme", r.getScheme());
        m.put("secure", r.isSecure());
        m.put("serverName", r.getServerName());
        m.put("serverPort", r.getServerPort());
        m.put("remoteAddr", r.getRemoteAddr());
        m.put("xForwardedFor", r.getHeader("X-Forwarded-For"));
        m.put("link", ServletUriComponentsBuilder.fromCurrentContextPath().path("/orders/1").toUriString());
        return m;
    }

    @GetMapping("/login-redirect")
    ResponseEntity<Void> redirect() {
        URI to = ServletUriComponentsBuilder.fromCurrentContextPath().path("/login").build().toUri();
        return ResponseEntity.status(302).location(to).build();
    }

    @GetMapping("/work")
    Map<String, Object> work(@RequestParam(defaultValue = "0") long ms) throws InterruptedException {
        long now = inFlight.incrementAndGet();
        try {
            Thread.sleep(ms + EXTRA_MS);
            return Map.of("instance", INSTANCE, "ms", ms + EXTRA_MS, "served", served.incrementAndGet(), "inFlight", now);
        } finally {
            inFlight.decrementAndGet();
        }
    }

    @PostMapping("/upload")
    Map<String, Object> upload(@RequestBody byte[] body) {
        return Map.of("instance", INSTANCE, "bytes", body.length);
    }
}
