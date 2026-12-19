package lab;

import org.apache.kafka.common.TopicPartition;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaOperations;
import org.springframework.kafka.listener.DeadLetterPublishingRecoverer;
import org.springframework.kafka.listener.DefaultErrorHandler;
import org.springframework.util.backoff.FixedBackOff;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.json.JsonMapper;

@SpringBootApplication
public class Aplikacja {
    private final Uslugi uslugi;
    private final JsonMapper json = JsonMapper.builder().build();

    Aplikacja(Uslugi uslugi) {
        this.uslugi = uslugi;
    }

    public static void main(String[] args) {
        SpringApplication.run(Aplikacja.class, args);
    }

    @KafkaListener(topics = "alerty")
    void obsluz(String tresc) {
        Alert a = json.readValue(tresc, Alert.class);          // zły JSON lub pole: wyjątek, którego nie ponawiamy
        uslugi.utworzZgloszenie(a, uslugi.reputacja(a.ip()));  // błąd usługi: wyjątek, który ponawiamy
        Awaria.poZapisie(a);                                   // tylko w labie: wypadek przed zatwierdzeniem pozycji
    }

    @Bean
    DefaultErrorHandler bledy(KafkaOperations<?, ?> kafka) {
        var dlt = new DeadLetterPublishingRecoverer(kafka, (r, e) -> new TopicPartition("alerty.dlt", r.partition()));
        var h = new DefaultErrorHandler(dlt, new FixedBackOff(50, 3));      // 3 ponowienia co 50 ms
        h.addNotRetryableExceptions(JacksonException.class, IllegalArgumentException.class);
        return h;
    }
}
