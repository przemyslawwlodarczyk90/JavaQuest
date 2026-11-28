package lab;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.gateway.filter.ratelimit.KeyResolver;
import org.springframework.context.annotation.Bean;
import reactor.core.publisher.Mono;

/** Gateway laboratorium 11/06: limit per klient (nagłówek X-Api-Key), stan limitera w Redis. */
@SpringBootApplication
public class GatewayLabApplication {
    public static void main(String[] args) {
        SpringApplication.run(GatewayLabApplication.class, args);
    }

    /** Klucz limitu: identyfikator klienta API. Brak nagłówka → pusty klucz → 403 (deny-empty-key). */
    @Bean
    KeyResolver apiKeyResolver() {
        return exchange -> Mono.justOrEmpty(exchange.getRequest().getHeaders().getFirst("X-Api-Key"));
    }
}
