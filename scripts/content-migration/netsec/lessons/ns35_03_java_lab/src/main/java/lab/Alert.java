package lab;

import java.time.Instant;

/** Kontrakt zdarzenia. Zły alert nie powstanie, więc reszta kodu nie musi go sprawdzać. */
public record Alert(String id, String regula, String ip, Instant czas) {
    public Alert {
        if (id == null || !id.matches("[A-Za-z0-9-]{1,40}")) throw new IllegalArgumentException("zły identyfikator");
        if (ip == null || !ip.matches("[0-9a-fA-F.:]{3,45}")) throw new IllegalArgumentException("zły adres");
        if (regula == null || czas == null) throw new IllegalArgumentException("brak pola");
    }
}
