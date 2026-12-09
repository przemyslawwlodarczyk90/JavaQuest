package lab;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

/**
 * Lab 23/11: sześć miejsc, w których wyjątek lub awaria zależności decyduje o bezpieczeństwie.
 * lab.secure=false — typowe „obsłużenie” błędu (fail open, komunikat wyjątku w odpowiedzi, brak zamknięcia zasobu,
 * brak transakcji, brak limitu czasu). lab.secure=true — fail secure i ProblemDetail bez szczegółów.
 * Awarie wstrzykuje test przez komponent Faults.
 */
@SpringBootApplication
public class FailApp {
    public static void main(String[] args) { SpringApplication.run(FailApp.class, args); }

    static final Logger LOG = LoggerFactory.getLogger("lab.app");

    @Bean
    SecurityFilterChain chain(HttpSecurity http) throws Exception {
        return http.csrf(c -> c.disable()).authorizeHttpRequests(a -> a.anyRequest().permitAll()).build(); // autoryzacja w kodzie (F1)
    }

    /** Wstrzykiwanie awarii z testów. */
    @Component
    public static class Faults {
        public volatile boolean policyDown, fraudDown;
        public volatile int ratesDelayMs;
        public final AtomicInteger openStreams = new AtomicInteger();
    }

    @Service
    public static class Policy { // zewnętrzna usługa uprawnień (np. OPA, serwis RBAC)
        final Faults f;
        Policy(Faults f) { this.f = f; }
        boolean allowed(String user, long doc) {
            if (f.policyDown) throw new IllegalStateException("policy-service: connection refused 10.0.7.31:8181");
            return doc == 1 || user.equals("adam");
        }
    }

    @Service
    public static class Bank {
        final JdbcTemplate jdbc;
        Bank(JdbcTemplate jdbc) { this.jdbc = jdbc; }
        void reset() { jdbc.update("DELETE FROM konto"); jdbc.update("INSERT INTO konto VALUES ('A', 1000), ('B', 0)"); }
        int sum() { return jdbc.queryForObject("SELECT SUM(saldo) FROM konto", Integer.class); }
        void transferNaive(int amount, boolean failMidway) {
            jdbc.update("UPDATE konto SET saldo = saldo - ? WHERE nr = 'A'", amount);
            if (failMidway) throw new IllegalStateException("awaria po obciążeniu konta A");
            jdbc.update("UPDATE konto SET saldo = saldo + ? WHERE nr = 'B'", amount);
        }
        @Transactional
        public void transferSafe(int amount, boolean failMidway) { transferNaive(amount, failMidway); }
    }

    /** Strumień, który liczy otwarte instancje (model połączenia/uchwytu pliku). */
    static class Tracked extends ByteArrayInputStream {
        final Faults f; boolean closed;
        Tracked(byte[] b, Faults f) { super(b); this.f = f; f.openStreams.incrementAndGet(); }
        @Override public void close() { if (!closed) { closed = true; f.openStreams.decrementAndGet(); } }
    }

    @RestController
    public static class Api {
        final Faults f; final Policy policy; final Bank bank; final boolean secure;
        final ExecutorService ex = Executors.newVirtualThreadPerTaskExecutor();
        Api(Faults f, Policy p, Bank b, @Value("${lab.secure}") boolean secure) { this.f = f; this.policy = p; this.bank = b; this.secure = secure; }

        // F1: autoryzacja przez zewnętrzną usługę
        @GetMapping("/docs/{id}")
        public ResponseEntity<String> doc(@PathVariable long id, @RequestHeader("X-User") String user) {
            boolean ok;
            try {
                ok = policy.allowed(user, id);
            } catch (Exception e) {
                LOG.warn("polityka niedostępna: {}", e.getMessage());
                ok = !secure; // podatnie: „żeby nie blokować użytkowników” — fail open
            }
            return ok ? ResponseEntity.ok("dokument " + id) : ResponseEntity.status(secure && f.policyDown ? 503 : 403).body("odmowa");
        }

        // F2: kontrola antyfraudowa przy zamówieniu
        @PostMapping("/orders")
        public ResponseEntity<String> order(@RequestParam int amount) {
            try {
                if (f.fraudDown) throw new TimeoutException("fraud-check: timeout po 3000 ms");
                if (amount > 5000) return ResponseEntity.status(422).body("odrzucone: podejrzane");
            } catch (Exception e) {
                LOG.warn("kontrola niedostępna: {}", e.getMessage());
                if (secure) return ResponseEntity.status(202).body("wstrzymane do ręcznej weryfikacji"); // fail secure
            }
            return ResponseEntity.ok("przyjęte " + amount);
        }

        // F3: komunikat wyjątku w odpowiedzi
        @GetMapping("/report")
        public Object report() {
            try {
                throw new IllegalStateException("JDBC: FATAL password authentication failed for user \"raporty\" (jdbc:postgresql://db-prod.internal:5432/sklep?password=Raporty2026!)");
            } catch (Exception e) {
                if (!secure) return ResponseEntity.status(500).body(Map.of("error", e.getMessage(), "type", e.getClass().getName()));
                String id = UUID.randomUUID().toString().substring(0, 8);
                LOG.error("błąd raportu traceId={}", id, e);
                ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, "Nie udało się wygenerować raportu.");
                pd.setProperty("traceId", id);
                return ResponseEntity.status(500).body(pd);
            }
        }

        // F4: zasób niezamknięty przy błędzie
        @PostMapping("/import")
        public ResponseEntity<String> importCsv(@RequestBody String csv) throws IOException {
            if (!secure) {
                BufferedReader r = new BufferedReader(new InputStreamReader(new Tracked(csv.getBytes(StandardCharsets.UTF_8), f)));
                int n = parse(r);   // wyjątek → close() nigdy nie zostanie wywołane
                r.close();
                return ResponseEntity.ok("wczytano " + n);
            }
            try (BufferedReader r = new BufferedReader(new InputStreamReader(new Tracked(csv.getBytes(StandardCharsets.UTF_8), f)))) {
                return ResponseEntity.ok("wczytano " + parse(r));
            }
        }

        static int parse(BufferedReader r) throws IOException {
            int n = 0;
            for (String line; (line = r.readLine()) != null; n++) if (line.split(";").length != 2) throw new IllegalArgumentException("zły wiersz " + (n + 1));
            return n;
        }

        // F5: przelew bez transakcji
        @PostMapping("/transfer")
        public ResponseEntity<String> transfer(@RequestParam int amount, @RequestParam(defaultValue = "false") boolean fail) {
            if (secure) bank.transferSafe(amount, fail); else bank.transferNaive(amount, fail);
            return ResponseEntity.ok("ok");
        }

        // F6: zależność bez limitu czasu
        @GetMapping("/rates")
        public ResponseEntity<String> rates() throws Exception {
            Callable<String> call = () -> { Thread.sleep(f.ratesDelayMs); return "EUR=4.21"; };
            if (!secure) return ResponseEntity.ok(call.call());
            try {
                return ResponseEntity.ok(ex.submit(call).get(500, TimeUnit.MILLISECONDS));
            } catch (TimeoutException e) {
                return ResponseEntity.status(503).body("kursy chwilowo niedostępne");
            }
        }
    }

    /** Wspólna obsługa nieprzewidzianych wyjątków. */
    @RestControllerAdvice
    public static class Errors {
        final boolean secure;
        Errors(@Value("${lab.secure}") boolean secure) { this.secure = secure; }
        @ExceptionHandler(Exception.class)
        public ResponseEntity<Object> any(Exception e) {
            String id = UUID.randomUUID().toString().substring(0, 8);
            LOG.error("nieobsłużony wyjątek traceId={}", id, e);
            if (!secure) return ResponseEntity.status(500).body(Map.of("error", String.valueOf(e.getMessage()), "trace", Arrays.toString(Arrays.copyOf(e.getStackTrace(), 3))));
            ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, "Wystąpił błąd. Podaj identyfikator zgłoszenia.");
            pd.setProperty("traceId", id);
            return ResponseEntity.status(e instanceof IllegalArgumentException ? 400 : 500).body(pd);
        }
    }
}
