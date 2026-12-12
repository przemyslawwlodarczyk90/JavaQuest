package lab;

import java.util.List;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Lab 24/08: minimalna aplikacja — różnice między obrazami wynikają tylko z obrazu bazowego i sposobu budowy. */
@SpringBootApplication
@RestController
public class SklepApp {
    public static void main(String[] args) { SpringApplication.run(SklepApp.class, args); }

    @GetMapping("/produkty")
    public List<String> produkty() { return List.of("kubek", "plecak"); }
}
