package lab;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.lang.management.ManagementFactory;
import java.time.Instant;
import java.util.Map;

/** Aplikacja labu 17/08: HTTPS z SSL bundle „web” (PEM, reload-on-update). /info pokazuje PID i czas startu JVM. */
@SpringBootApplication
@RestController
public class CertApp {
    static final Instant STARTED = Instant.now();

    public static void main(String[] args) { SpringApplication.run(CertApp.class, args); }

    @GetMapping("/info")
    Map<String, Object> info() {
        return Map.of("pid", ProcessHandle.current().pid(), "started", STARTED.toString(),
                "uptimeMs", ManagementFactory.getRuntimeMXBean().getUptime());
    }
}
