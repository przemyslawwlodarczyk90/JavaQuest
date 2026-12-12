package lab;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.ContextClosedEvent;
import org.springframework.context.event.EventListener;
import org.springframework.security.authentication.event.AbstractAuthenticationFailureEvent;
import org.springframework.security.authentication.event.AuthenticationSuccessEvent;
import org.springframework.security.authorization.event.AuthorizationDeniedEvent;
import org.springframework.security.web.authentication.WebAuthenticationDetails;
import org.springframework.stereotype.Component;

/**
 * Zdarzenia bezpieczeństwa jako ustrukturyzowane wpisy ECS (logger AUDYT, pary klucz-wartość SLF4J 2):
 * event.category / event.action / event.outcome / user.name / source.ip — bez haseł i treści żądań.
 */
@Component
class Audyt {
    private static final Logger AUDYT = LoggerFactory.getLogger("AUDYT");

    private static String ip(Object details) {
        return details instanceof WebAuthenticationDetails w ? w.getRemoteAddress() : "nieznany";
    }

    @EventListener
    void sukces(AuthenticationSuccessEvent e) {
        AUDYT.atInfo().addKeyValue("event.category", "authentication").addKeyValue("event.action", "logowanie")
            .addKeyValue("event.outcome", "success").addKeyValue("user.name", e.getAuthentication().getName())
            .addKeyValue("source.ip", ip(e.getAuthentication().getDetails())).log("Udane uwierzytelnienie");
    }

    @EventListener
    void porazka(AbstractAuthenticationFailureEvent e) {
        AUDYT.atWarn().addKeyValue("event.category", "authentication").addKeyValue("event.action", "logowanie")
            .addKeyValue("event.outcome", "failure").addKeyValue("user.name", e.getAuthentication().getName())
            .addKeyValue("source.ip", ip(e.getAuthentication().getDetails()))
            .addKeyValue("event.reason", e.getException().getClass().getSimpleName()).log("Nieudane uwierzytelnienie");
    }

    @EventListener
    void odmowa(AuthorizationDeniedEvent<?> e) {
        var a = e.getAuthentication().get();
        if (a == null || !a.isAuthenticated() || "anonymousUser".equals(a.getName())) return;   // brak logowania = obsłużone wyżej
        AUDYT.atWarn().addKeyValue("event.category", "iam").addKeyValue("event.action", "odmowa-dostepu")
            .addKeyValue("event.outcome", "failure").addKeyValue("user.name", a.getName())
            .addKeyValue("source.ip", ip(a.getDetails())).log("Odmowa dostępu do zasobu");
    }

    static void zmianaKonfiguracji(String kto, String klucz, String stara, String nowa) {
        AUDYT.atInfo().addKeyValue("event.category", "configuration").addKeyValue("event.action", "zmiana-konfiguracji")
            .addKeyValue("event.outcome", "success").addKeyValue("user.name", kto).addKeyValue("konfiguracja.klucz", klucz)
            .addKeyValue("konfiguracja.stara", stara).addKeyValue("konfiguracja.nowa", nowa).log("Zmiana konfiguracji");
    }

    static void bladWalidacji(String kto, String pole, String powod) {
        AUDYT.atWarn().addKeyValue("event.category", "web").addKeyValue("event.action", "blad-walidacji")
            .addKeyValue("event.outcome", "failure").addKeyValue("user.name", kto).addKeyValue("walidacja.pole", pole)
            .addKeyValue("event.reason", powod).log("Odrzucone dane wejściowe");
    }

    @EventListener
    void start(ApplicationReadyEvent e) {
        AUDYT.atInfo().addKeyValue("event.category", "process").addKeyValue("event.action", "start-aplikacji")
            .addKeyValue("event.outcome", "success").log("Aplikacja uruchomiona");
    }

    @EventListener
    void stop(ContextClosedEvent e) {
        AUDYT.atInfo().addKeyValue("event.category", "process").addKeyValue("event.action", "zatrzymanie-aplikacji")
            .addKeyValue("event.outcome", "success").log("Aplikacja zatrzymywana");
    }
}
