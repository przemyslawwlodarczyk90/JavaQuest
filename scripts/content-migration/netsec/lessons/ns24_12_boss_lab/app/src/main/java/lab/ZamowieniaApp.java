package lab;

import java.util.List;
import java.util.Map;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

/** Lab 24/12 (Boss): mikroserwis zamówień przepuszczany przez bezpieczny pipeline od commitu do produkcji. */
@SpringBootApplication
@RestController
public class ZamowieniaApp {
    private static final Map<String, List<String>> ZAMOWIENIA = Map.of("Z-1001", List.of("kubek", "plecak"), "Z-1002", List.of("termos"));

    public static void main(String[] args) { SpringApplication.run(ZamowieniaApp.class, args); }

    @GetMapping("/zamowienia/{id}")
    public List<String> zamowienie(@PathVariable String id) {
        if (!id.matches("Z-\\d{4}")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "nieprawidłowy identyfikator");
        }
        List<String> z = ZAMOWIENIA.get(id);
        if (z == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        return z;
    }

    @GetMapping("/zdrowie")
    public Map<String, String> zdrowie() { return Map.of("status", "UP"); }
}
