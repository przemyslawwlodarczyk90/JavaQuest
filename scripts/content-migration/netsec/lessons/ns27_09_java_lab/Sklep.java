import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InvalidClassException;
import java.io.ObjectInputFilter;
import java.io.ObjectInputStream;
import java.io.PrintStream;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Lab 27/09: mała usługa sklepu z dziennikiem zdarzeń bezpieczeństwa w JSON (czysty JDK, tylko 127.0.0.1).
 * Nagłówki X-Lab-* ustawia generator ruchu: czas zdarzenia i adres klienta. W prawdziwej usłudze takich nagłówków nie wolno ufać.
 * Punkt /faktury/ ma celową lukę BOLA: zwraca cudzy dokument z kodem 200.
 */
public class Sklep {
    private static final Map<String, String> TOKENY = new ConcurrentHashMap<>();
    private static final PrintStream LOG = new PrintStream(System.out, true, StandardCharsets.UTF_8);

    public static void main(String[] args) throws IOException {
        var s = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
        s.createContext("/login", x -> obsluz(x, Sklep::login));
        s.createContext("/zamowienia/", x -> obsluz(x, e -> obiekt(e, "zamowienie", true)));
        s.createContext("/faktury/", x -> obsluz(x, e -> obiekt(e, "faktura", false)));
        s.createContext("/import", x -> obsluz(x, Sklep::importuj));
        s.createContext("/kupon", x -> obsluz(x, Sklep::kupon));
        s.createContext("/profil/email", x -> obsluz(x, e -> zalogowany(e, "email_changed")));
        s.createContext("/zakup", x -> obsluz(x, e -> zalogowany(e, "purchase")));
        s.createContext("/admin/rola", x -> obsluz(x, e -> zalogowany(e, "role_changed")));
        s.start();
        System.err.println("PORT " + s.getAddress().getPort());
        System.err.flush();
    }

    interface Akcja { int wykonaj(HttpExchange x) throws IOException; }

    static void obsluz(HttpExchange x, Akcja a) throws IOException {
        int kod;
        try {
            String ua = naglowek(x, "User-Agent");
            if (ua.contains("${")) zdarzenie(x, "suspicious_header", "unknown", Map.of("header", "User-Agent", "value", ua.substring(0, Math.min(200, ua.length()))));
            kod = a.wykonaj(x);
        } catch (RuntimeException e) {
            zdarzenie(x, "unhandled_error", "failure", Map.of("error_type", e.getClass().getSimpleName()));
            kod = 500;
        }
        x.sendResponseHeaders(kod, -1);
        x.close();
    }

    static int login(HttpExchange x) throws IOException {
        var p = new String(x.getRequestBody().readNBytes(2000), StandardCharsets.UTF_8).split("\\|", 3);
        boolean ok = p.length == 3 && p[1].equals("dobre");
        var pola = new LinkedHashMap<String, Object>();
        pola.put("user_name", p[0]);
        pola.put("new_device", p.length == 3 && p[2].equals("nowe"));
        zdarzenie(x, "login", ok ? "success" : "failure", pola);
        if (!ok) return 401;
        String t = UUID.randomUUID().toString();
        TOKENY.put(t, p[0]);
        x.getResponseHeaders().set("X-Token", t);
        return 204;
    }

    /** Zamówienie i faktura o numerze n należą do użytkownika u(n mod 100). Istnieją numery 1–9999. */
    static int obiekt(HttpExchange x, String typ, boolean sprawdzaj) {
        String kto = uzytkownik(x);
        if (kto == null) return 401;
        int n = Integer.parseInt(x.getRequestURI().getPath().replaceAll(".*/", ""));
        boolean jest = n >= 1 && n <= 9999, swoje = kto.equals("u" + n % 100);
        int kod = !jest ? 404 : swoje || !sprawdzaj ? 204 : 403;
        zdarzenie(x, "object_read", kod == 204 ? "success" : "failure", Map.of("user_name", kto, "object_type", typ, "object_id", n, "status", kod, "foreign", jest && !swoje));
        return kod;
    }

    static int importuj(HttpExchange x) throws IOException {
        byte[] b = x.getRequestBody().readNBytes(100_000);
        var filtr = ObjectInputFilter.Config.createFilter("maxdepth=5;maxbytes=100000;java.util.ArrayList;java.lang.Object;java.lang.String;!*");
        try (var in = new ObjectInputStream(new ByteArrayInputStream(b))) {
            in.setObjectInputFilter(filtr);
            in.readObject();
            zdarzenie(x, "import", "success", Map.of());
            return 204;
        } catch (InvalidClassException e) {
            zdarzenie(x, "deserialization_rejected", "failure", Map.of("error_type", "InvalidClassException"));
            return 400;
        } catch (IOException | ClassNotFoundException e) {
            zdarzenie(x, "import_invalid", "failure", Map.of("error_type", e.getClass().getSimpleName()));
            return 400;
        }
    }

    static int kupon(HttpExchange x) throws IOException {
        String kto = uzytkownik(x);
        if (kto == null) return 401;
        var p = new String(x.getRequestBody().readNBytes(500), StandardCharsets.UTF_8).split("\\|");
        zdarzenie(x, "coupon_used", "success", Map.of("user_name", kto, "coupon", p[0], "payment_hash", p[1]));
        return 204;
    }

    static int zalogowany(HttpExchange x, String akcja) {
        String kto = uzytkownik(x);
        if (kto == null) return 401;
        zdarzenie(x, akcja, "success", Map.of("user_name", kto, "change_id", naglowek(x, "X-Zgloszenie")));
        return 204;
    }

    static String uzytkownik(HttpExchange x) {
        return TOKENY.get(naglowek(x, "X-Token"));
    }

    static String naglowek(HttpExchange x, String n) {
        String v = x.getRequestHeaders().getFirst(n);
        return v == null ? "" : v;
    }

    static void zdarzenie(HttpExchange x, String akcja, String wynik, Map<String, ?> pola) {
        var m = new LinkedHashMap<String, Object>();
        m.put("ts", Instant.parse(naglowek(x, "X-Lab-Czas")).toString());
        m.put("action", akcja);
        m.put("outcome", wynik);
        m.put("src_ip", naglowek(x, "X-Lab-Ip"));
        m.put("path", x.getRequestURI().getPath().replaceAll("\\d+", "{id}"));
        m.putAll(pola);
        var b = new StringBuilder("{");
        m.forEach((k, v) -> b.append(b.length() > 1 ? "," : "").append(tekst(k)).append(':').append(v instanceof Number || v instanceof Boolean ? v : tekst(String.valueOf(v))));
        LOG.println(b.append('}'));
    }

    /** Kodowanie JSON: znak nowej linii od użytkownika nie może utworzyć drugiego zdarzenia. */
    static String tekst(String s) {
        var b = new StringBuilder("\"");
        for (char c : s.toCharArray()) {
            if (c == '"' || c == '\\') b.append('\\').append(c);
            else if (c < 32) b.append(String.format("\\u%04x", (int) c));
            else b.append(c);
        }
        return b.append('"').toString();
    }
}
