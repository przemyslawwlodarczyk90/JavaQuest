package com.example.javaquest.platform.content;

import java.io.IOException;

import jakarta.annotation.PostConstruct;
import org.springframework.context.annotation.DependsOn;
import org.springframework.stereotype.Component;

/**
 * Uruchamia {@link ContentRefresher#refreshIfChanged()} podczas startu aplikacji, PRZED otwarciem
 * portu HTTP.
 *
 * <p>Dlaczego osobna klasa: {@code refreshIfChanged()} jest {@code @Transactional}, a adnotacja ta dziala
 * tylko przy wywolaniu PRZEZ proxy AOP beana. Samo-wywolanie z {@code @PostConstruct} na tym samym obiekcie
 * omija proxy, a tutaj wstrzykniety jest juz gotowy, opakowany bean.
 *
 * <p>Celowo {@code @PostConstruct}, NIE {@code ApplicationRunner} - ten drugi rusza dopiero PO otwarciu
 * portu, wiec uzytkownik widzialby puste lekcje przez caly czas wczytywania.
 */
@Component
@DependsOn("courseTrackConstraintSync")
class ContentBootstrap {

    private final ContentRefresher contentRefresher;

    ContentBootstrap(ContentRefresher contentRefresher) {
        this.contentRefresher = contentRefresher;
    }

    @PostConstruct
    void init() throws IOException {
        contentRefresher.refreshIfChanged();
    }
}
