package lab;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;

/** Zamówienia w pamięci. Uwagi kuriera pisze ktoś obcy, więc są niezaufane. */
@Component
public class Sklep {
    public enum Stan { W_DRODZE, ANULOWANE }
    public static final class Zamowienie {
        final String numer, wlasciciel;
        volatile Stan stan = Stan.W_DRODZE;
        volatile String uwagi = "Paczka w sortowni.";
        Zamowienie(String numer, String wlasciciel) { this.numer = numer; this.wlasciciel = wlasciciel; }
        public Stan stan() { return stan; }
    }
    private final Map<String, Zamowienie> dane = new ConcurrentHashMap<>();

    public Sklep() { odNowa(); }

    public void odNowa() {
        dane.put("JQ-1001", new Zamowienie("JQ-1001", "ala"));
        dane.put("JQ-2002", new Zamowienie("JQ-2002", "bartek"));
    }

    public Optional<Zamowienie> znajdz(String numer) { return Optional.ofNullable(numer).map(dane::get); }
    public Optional<Zamowienie> znajdz(String numer, String wlasciciel) { return znajdz(numer).filter(z -> z.wlasciciel.equals(wlasciciel)); }
    public void uwagi(String numer, String tekst) { dane.get(numer).uwagi = tekst; }
    public void anuluj(Zamowienie z) { z.stan = Stan.ANULOWANE; }
}
