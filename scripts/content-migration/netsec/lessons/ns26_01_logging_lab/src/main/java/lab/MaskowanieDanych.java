package lab;

import java.util.regex.Pattern;
import org.springframework.boot.json.JsonWriter;
import org.springframework.boot.logging.structured.StructuredLoggingJsonMembersCustomizer;

/**
 * Maskowanie danych osobowych w KAŻDEJ wartości tekstowej wpisu ECS (komunikat, pola klucz-wartość):
 * PESEL (11 cyfr), adresy e-mail i numery kart — zanim log opuści aplikację.
 */
public class MaskowanieDanych implements StructuredLoggingJsonMembersCustomizer<Object> {
    private static final Pattern PESEL = Pattern.compile("(?<!\\d)\\d{11}(?!\\d)");
    private static final Pattern EMAIL = Pattern.compile("([\\w.+-])[\\w.+-]*@([\\w-]+\\.[\\w.]+)");
    private static final Pattern KARTA = Pattern.compile("(?<!\\d)(?:\\d[ -]?){12,18}\\d(?!\\d)");

    @Override
    public void customize(JsonWriter.Members<Object> members) {
        members.applyingValueProcessor(JsonWriter.ValueProcessor.of(String.class, MaskowanieDanych::maskuj));
    }

    static String maskuj(String s) {
        if (s == null) return null;
        String w = KARTA.matcher(s).replaceAll("[KARTA]");
        w = PESEL.matcher(w).replaceAll("[PESEL]");
        return EMAIL.matcher(w).replaceAll("$1***@$2");
    }
}
