package lab;

import java.util.Map;
import java.util.OptionalInt;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

/** Klienci HTTP: reputacja (odczyt) i zgłoszenia (zapis z kluczem idempotentności). */
@Component
public class Uslugi {
    private final RestClient http;

    Uslugi(RestClient.Builder b, @Value("${uslugi.adres}") String adres) {
        http = b.baseUrl(adres).build();
    }

    OptionalInt reputacja(String ip) {
        Map<?, ?> m = http.get().uri("/reputacja/{ip}", ip).retrieve().body(Map.class);
        return m != null && m.get("ocena") instanceof Number n ? OptionalInt.of(n.intValue()) : OptionalInt.empty();
    }

    void utworzZgloszenie(Alert a, OptionalInt ocena) {
        http.post().uri("/zgloszenia")
            .header("Idempotency-Key", "alert/" + a.id())
            .body(Map.of("alert", a.id(), "ip", a.ip(), "ocena", ocena.isPresent() ? ocena.getAsInt() : "brak"))
            .retrieve().toBodilessEntity();
    }
}
