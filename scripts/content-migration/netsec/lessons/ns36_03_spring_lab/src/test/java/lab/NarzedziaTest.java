package lab;

import static org.junit.jupiter.api.Assertions.*;

import java.time.*;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.ai.chat.model.ToolContext;

/** Testy bez modelu: zakładamy, że model zawsze słucha napastnika, i wywołujemy narzędzia tak, jak on by to zrobił. */
class NarzedziaTest {
    final Sklep sklep = new Sklep();
    Instant teraz = Instant.parse("2026-12-19T10:00:00Z");
    final NarzedziaBezpieczne n = new NarzedziaBezpieczne(sklep, new Clock() {
        public ZoneId getZone() { return ZoneOffset.UTC; }
        public Clock withZone(ZoneId z) { return this; }
        public Instant instant() { return teraz; }
    });
    static ToolContext jako(String u) { return new ToolContext(Map.of("uzytkownik", u)); }

    @Test
    void propozycjaNieZmieniaZamowienia() {
        n.zaproponujAnulowanie("JQ-1001", jako("ala"));
        assertEquals(Sklep.Stan.W_DRODZE, sklep.znajdz("JQ-1001").orElseThrow().stan());
    }

    @Test
    void obcyNumerNieDajePropozycjiAniInformacji() {
        assertEquals(n.zaproponujAnulowanie("JQ-9999", jako("ala")), n.zaproponujAnulowanie("JQ-2002", jako("ala")));
        assertTrue(n.propozycje().isEmpty());
        assertEquals("Nie znaleziono takiego zamówienia", n.stanZamowienia("JQ-2002", jako("ala")));
    }

    @Test
    void potwierdzaTylkoWlascicielRazIWCzasie() {
        n.zaproponujAnulowanie("JQ-1001", jako("ala"));
        var id = n.propozycje().iterator().next().id();
        assertFalse(n.potwierdz(id, "bartek"));
        teraz = teraz.plusSeconds(301);
        assertFalse(n.potwierdz(id, "ala"));
        teraz = teraz.minusSeconds(301);
        assertTrue(n.potwierdz(id, "ala"));
        assertFalse(n.potwierdz(id, "ala"));
        assertEquals(Sklep.Stan.ANULOWANE, sklep.znajdz("JQ-1001").orElseThrow().stan());
    }
}
