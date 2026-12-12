package lab;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

/** Lab 26/01: mały sklep z uwierzytelnianiem, autoryzacją, zmianą konfiguracji i walidacją — źródło zdarzeń bezpieczeństwa. */
@SpringBootApplication
@RestController
public class SklepApp {
    private static final Logger LOG = LoggerFactory.getLogger(SklepApp.class);
    private final Map<String, String> konfiguracja = new ConcurrentHashMap<>(Map.of("limit-zwrotow", "3"));

    public static void main(String[] args) { SpringApplication.run(SklepApp.class, args); }

    @Bean
    SecurityFilterChain filtry(HttpSecurity http) throws Exception {
        http.authorizeHttpRequests(a -> a.requestMatchers("/admin/**").hasRole("ADMIN").anyRequest().authenticated())
            .httpBasic(Customizer.withDefaults())
            .csrf(c -> c.disable());     // API bez sesji przeglądarki (lab)
        return http.build();
    }

    @Bean
    InMemoryUserDetailsManager uzytkownicy(PasswordEncoder enc) {
        return new InMemoryUserDetailsManager(
            User.withUsername("anna").password(enc.encode("Haslo-Anny-2601")).roles("USER").build(),
            User.withUsername("admin").password(enc.encode("Haslo-Admina-2601")).roles("ADMIN").build());
    }

    @Bean
    PasswordEncoder enc() { return PasswordEncoderFactories.createDelegatingPasswordEncoder(); }

    @GetMapping("/api/zamowienia/{id}")
    Map<String, Object> zamowienie(@PathVariable String id) { return Map.of("id", id, "status", "wysłane"); }

    @PostMapping("/admin/konfiguracja")
    Map<String, String> zmien(@RequestParam String klucz, @RequestParam String wartosc, Authentication kto) {
        String stara = konfiguracja.put(klucz, wartosc);
        Audyt.zmianaKonfiguracji(kto.getName(), klucz, stara, wartosc);
        return konfiguracja;
    }

    @PostMapping("/api/klienci")
    Map<String, String> nowyKlient(@RequestBody Map<String, String> klient, Authentication kto) {
        if (!Pesel.poprawny(klient.getOrDefault("pesel", ""))) {
            Audyt.bladWalidacji(kto.getName(), "pesel", "nieprawidłowa suma kontrolna");
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "nieprawidłowe dane");
        }
        // typowy „log diagnostyczny” z całym obiektem — maskowanie musi to wyłapać
        LOG.info("Nowy klient zapisany: {}", klient);
        return Map.of("status", "zapisano");
    }
}
