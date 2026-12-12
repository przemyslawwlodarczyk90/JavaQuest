package lab;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.Base64;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;

/** Scenariusz generujący zdarzenia bezpieczeństwa przez prawdziwy serwer HTTP (logi ECS trafiają do pliku). */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class ScenariuszTest {
    @LocalServerPort
    int port;
    final HttpClient http = HttpClient.newHttpClient();

    int wyslij(String metoda, String sciezka, String user, String haslo, String body) throws Exception {
        var b = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + sciezka));
        if (user != null) b.header("Authorization", "Basic " + Base64.getEncoder().encodeToString((user + ":" + haslo).getBytes()));
        if (body != null) b.header("Content-Type", "application/json").method(metoda, HttpRequest.BodyPublishers.ofString(body));
        else b.method(metoda, HttpRequest.BodyPublishers.noBody());
        return http.send(b.build(), HttpResponse.BodyHandlers.discarding()).statusCode();
    }

    @Test
    void scenariusz() throws Exception {
        for (int i = 0; i < 3; i++) assertThat(wyslij("GET", "/api/zamowienia/Z-1", "anna", "zle-haslo-" + i, null)).isEqualTo(401);
        assertThat(wyslij("GET", "/api/zamowienia/Z-1", "anna", "Haslo-Anny-2601", null)).isEqualTo(200);
        assertThat(wyslij("POST", "/admin/konfiguracja?klucz=limit-zwrotow&wartosc=10", "anna", "Haslo-Anny-2601", null)).isEqualTo(403);
        assertThat(wyslij("POST", "/admin/konfiguracja?klucz=limit-zwrotow&wartosc=5", "admin", "Haslo-Admina-2601", null)).isEqualTo(200);
        assertThat(wyslij("POST", "/api/klienci", "anna", "Haslo-Anny-2601", "{\"imie\":\"Jan\",\"pesel\":\"12345678901\"}")).isEqualTo(400);
        assertThat(wyslij("POST", "/api/klienci", "anna", "Haslo-Anny-2601",
                "{\"imie\":\"Jan\",\"pesel\":\"44051401458\",\"email\":\"jan.kowalski@example.com\",\"karta\":\"4111 1111 1111 1111\"}")).isEqualTo(200);
        assertThat(wyslij("GET", "/api/zamowienia/Z-2", null, null, null)).isEqualTo(401);
    }
}
