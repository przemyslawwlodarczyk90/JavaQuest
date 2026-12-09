package lab;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.*;

@SpringBootApplication
@RestController
public class App {
    public static void main(String[] a) {
        SpringApplication.run(App.class, a);
    }

    @GetMapping("/api/produkty")
    String produkty() {
        return "[\"kubek\"]";
    }

    @GetMapping("/api/blad")
    String blad() {
        throw new IllegalStateException("SELECT * FROM klienci na db-prod-01.wewn:5432 nie powiodlo sie");
    }

    @PostMapping("/api/zamowienia")
    String zamow(@RequestBody String json) {
        return "przyjeto " + json.length();
    }
}
