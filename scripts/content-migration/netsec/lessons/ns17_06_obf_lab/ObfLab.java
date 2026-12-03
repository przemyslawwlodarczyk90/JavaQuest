import ch.qos.logback.classic.Logger;
import ch.qos.logback.classic.LoggerContext;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.LayoutBase;
import ch.qos.logback.core.OutputStreamAppender;
import ch.qos.logback.core.encoder.LayoutWrappingEncoder;
import org.slf4j.LoggerFactory;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.HashMap;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Build Lab 17/06: maskowanie danych w logach Logback (PESEL z sumą kontrolną, karty z algorytmem Luhna, Bearer/JWT, IBAN,
 * e-mail), tokenizacja (skarbiec), pseudonimizacja HMAC vs „anonimizacja” SHA-256 (odwracalna przez przeszukanie
 * przestrzeni PESEL), steganografia LSB w PNG i jej wykrywanie statystyczne.
 * Uruchom: java -cp "libs/*" ObfLab.java [--json]
 * libs z Maven Central (SHA-256): logback-classic-1.5.18 3e1533d0321f8815eef46750aee0111b41554f9a4644c3c4d2d404744b09f60f,
 *   logback-core-1.5.18 85139e7b57b464f8e5e36326dd81317648bed199ccc4f98cd42585f8d7571027, slf4j-api-2.0.17 7b751d952061954d5abfed7181c1f645d336091b679891591d63329c622eb832
 */
public class ObfLab {
    static final Map<String, String> OUT = new LinkedHashMap<>();
    static String q(String s) { return "\"" + s.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n").replace("\t", " ") + "\""; }
    static void put(String k, Object v) { OUT.put(k, v instanceof String s ? q(s) : String.valueOf(v)); }

    // ---------------- reguły maskowania
    static boolean peselOk(String p) {
        int[] w = {1, 3, 7, 9, 1, 3, 7, 9, 1, 3}; int s = 0;
        for (int i = 0; i < 10; i++) s += w[i] * (p.charAt(i) - '0');
        return (10 - s % 10) % 10 == p.charAt(10) - '0';
    }
    static boolean luhn(String d) {
        int s = 0; boolean dbl = false;
        for (int i = d.length() - 1; i >= 0; i--) { int x = d.charAt(i) - '0'; if (dbl) { x *= 2; if (x > 9) x -= 9; } s += x; dbl = !dbl; }
        return s % 10 == 0;
    }
    static final Pattern PESEL = Pattern.compile("(?<!\\d)\\d{11}(?!\\d)");
    static final Pattern CARD = Pattern.compile("(?<!\\d)(?:\\d[ -]?){12,18}\\d(?!\\d)");
    static final Pattern BEARER = Pattern.compile("(?i)(bearer\\s+)[A-Za-z0-9._~+/=-]{12,}");
    static final Pattern JWT = Pattern.compile("eyJ[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+");
    static final Pattern IBAN = Pattern.compile("\\bPL\\d{2}(?: ?\\d{4}){6}\\b");
    static final Pattern EMAIL = Pattern.compile("\\b([A-Za-z0-9._%+-])[A-Za-z0-9._%+-]*(@[A-Za-z0-9.-]+\\.[A-Za-z]{2,})\\b");
    static final Pattern PASS = Pattern.compile("(?i)(\"?(?:password|haslo|secret)\"?\\s*[:=]\\s*\"?)[^\",\\s}]+");
    static int masked = 0, kept = 0;

    static String mask(String s) {
        s = replace(BEARER, s, m -> m.group(1) + "***");
        s = replace(JWT, s, m -> "eyJ***");
        s = replace(PASS, s, m -> m.group(1) + "***");
        s = replace(IBAN, s, m -> "PL** **** … " + m.group().replace(" ", "").substring(24));
        s = replace(CARD, s, m -> { String d = m.group().replaceAll("[ -]", "");
            if (d.length() >= 13 && luhn(d)) return "**** **** **** " + d.substring(d.length() - 4);
            kept++; return m.group(); });
        s = replace(PESEL, s, m -> { if (peselOk(m.group())) return "*******" + m.group().substring(7, 10) + "*"; kept++; return m.group(); });
        s = replace(EMAIL, s, m -> m.group(1) + "***" + m.group(2));
        return s;
    }
    interface R { String apply(Matcher m); }
    static String replace(Pattern p, String s, R r) {
        Matcher m = p.matcher(s); StringBuilder sb = new StringBuilder();
        while (m.find()) { String rep = r.apply(m); if (!rep.equals(m.group())) masked++; m.appendReplacement(sb, Matcher.quoteReplacement(rep)); }
        m.appendTail(sb); return sb.toString();
    }

    /** Layout Logbacka: wzorzec + maskowanie komunikatu i argumentów (w aplikacji: konwerter %mask w logback.xml). */
    public static class MaskingLayout extends LayoutBase<ILoggingEvent> {
        public String doLayout(ILoggingEvent e) {
            return e.getLevel() + " " + e.getLoggerName().replaceAll(".*\\.", "") + " - " + mask(e.getFormattedMessage()) + "\n";
        }
    }

    static String[] logLines() {
        return new String[]{
            "Rejestracja klienta pesel=85010112345 email=jan.kowalski@firma.pl",
            "Zamowienie 20261203001 klienta 85010112345 oplacone karta 4111 1111 1111 1111",
            "Numer zamowienia 12345678901 (nie PESEL — zla suma kontrolna)",
            "Przelew na PL61 1090 1014 0000 0712 1981 2874 kwota 120.00",
            "Wywolanie API Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMDAxIn0.sGv2kXr3U4yPz9V0q1wQ",
            "Body: {\"login\":\"anna\",\"password\":\"Lato2026!\"}",
            "Numer sledzenia przesylki 6123456789012345 (nie karta — Luhn)"
        };
    }

    public static void main(String[] args) throws Exception {
        // ---------- 1. Logback bez i z maskowaniem
        LoggerContext ctx = (LoggerContext) LoggerFactory.getILoggerFactory();
        StringBuilder results = new StringBuilder();
        for (boolean on : new boolean[]{false, true}) {
            ctx.reset();
            ByteArrayOutputStream buf = new ByteArrayOutputStream();
            LayoutBase<ILoggingEvent> layout = on ? new MaskingLayout() : new LayoutBase<>() { public String doLayout(ILoggingEvent e) { return e.getLevel() + " " + e.getLoggerName().replaceAll(".*\\.", "") + " - " + e.getFormattedMessage() + "\n"; } };
            layout.setContext(ctx); layout.start();
            LayoutWrappingEncoder<ILoggingEvent> enc = new LayoutWrappingEncoder<>(); enc.setContext(ctx); enc.setLayout(layout); enc.setCharset(StandardCharsets.UTF_8); enc.start();
            OutputStreamAppender<ILoggingEvent> app = new OutputStreamAppender<>(); app.setContext(ctx); app.setEncoder(enc); app.setOutputStream(buf); app.start();
            Logger log = ctx.getLogger("lab.KlientService"); log.addAppender(app); log.setAdditive(false);
            masked = 0; kept = 0;
            for (String l : logLines()) log.info("{}", l);
            app.stop();
            put(on ? "log_masked" : "log_plain", buf.toString(StandardCharsets.UTF_8).trim());
            if (on) { put("mask_count", masked); put("kept_false_positive_candidates", kept); }
        }
        // wydajność maskowania
        long t = System.nanoTime(); for (int i = 0; i < 100_000; i++) mask(logLines()[i % 7]); put("mask_us_per_line", Math.round((System.nanoTime() - t) / 1e3 / 100_000 * 100) / 100.0);

        // ---------- 2. tokenizacja: skarbiec token ↔ PAN, token z zachowaniem formatu i ostatnich 4 cyfr
        SecureRandom rng = new SecureRandom();
        Map<String, String> vault = new HashMap<>(), rev = new HashMap<>();
        String pan = "4111111111111111";
        String token = null;
        do { StringBuilder sb = new StringBuilder("9"); for (int i = 0; i < 11; i++) sb.append(rng.nextInt(10)); token = sb + pan.substring(12); } while (luhn(token) || vault.containsKey(token));
        vault.put(token, pan); rev.put(pan, token);
        put("token", token); put("token_luhn_valid", luhn(token)); put("detoken", vault.get(token).substring(0, 6) + "******" + pan.substring(12));

        // ---------- 3. pseudonimizacja: SHA-256(PESEL) vs HMAC(klucz, PESEL)
        String pesel = "85111845676";                 // osoba urodzona 18.11.1985
        String sha = HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(pesel.getBytes()));
        byte[] key = new byte[32]; rng.nextBytes(key);
        Mac mac = Mac.getInstance("HmacSHA256"); mac.init(new SecretKeySpec(key, "HmacSHA256"));
        String hm = HexFormat.of().formatHex(mac.doFinal(pesel.getBytes()));
        put("sha_pseudonym", sha.substring(0, 16)); put("hmac_pseudonym", hm.substring(0, 16));
        // odwrócenie SHA-256: znany rok urodzenia (1985) → przeszukanie wszystkich dat × numerów seryjnych z poprawną sumą
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        byte[] target = HexFormat.of().parseHex(sha);
        long t0 = System.nanoTime(); long tried = 0; String found = null;
        int[] dim = {31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
        outer:
        for (int mo = 1; mo <= 12; mo++) for (int d = 1; d <= dim[mo - 1]; d++) for (int ser = 0; ser < 10000; ser++) {
            String p10 = String.format("85%02d%02d%04d", mo, d, ser);
            int[] w = {1, 3, 7, 9, 1, 3, 7, 9, 1, 3}; int s = 0; for (int i = 0; i < 10; i++) s += w[i] * (p10.charAt(i) - '0');
            String cand = p10 + ((10 - s % 10) % 10); tried++;
            if (MessageDigest.isEqual(md.digest(cand.getBytes()), target)) { found = cand; break outer; }
        }
        double rs = (System.nanoTime() - t0) / 1e9; put("sha_reversed", found); put("sha_tried", tried); put("sha_reverse_s", Math.round(rs * 100) / 100.0); put("sha_rate", Math.round(tried / rs));
        put("pesel_space_1950_2009", 60L * 365 * 10000);

        // ---------- 4. steganografia LSB w PNG
        int W = 256, H = 256; BufferedImage img = new BufferedImage(W, H, BufferedImage.TYPE_INT_RGB);
        for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {          // „zdjęcie”: gładki gradient z łagodnym szumem
            int r = Math.min(255, Math.max(0, x + (int) (Math.sin(y / 9.0) * 8))), g = Math.min(255, Math.max(0, y)), b = (x * y / 256) & 0xFF;
            img.setRGB(x, y, (r << 16) | (g << 8) | b);
        }
        byte[] secret = ("RAPORT-POUFNY;klienci=12873;" + "x".repeat(4000)).getBytes(StandardCharsets.UTF_8);
        BufferedImage stego = new BufferedImage(W, H, BufferedImage.TYPE_INT_RGB);
        int bit = 0, totalBits = (4 + secret.length) * 8;
        byte[] payload = java.nio.ByteBuffer.allocate(4 + secret.length).putInt(secret.length).put(secret).array();
        for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
            int rgb = img.getRGB(x, y);
            if (bit < totalBits) { int v = (payload[bit / 8] >> (7 - bit % 8)) & 1; rgb = (rgb & ~1) | v; bit++; }   // LSB kanału niebieskiego
            stego.setRGB(x, y, rgb);
        }
        ByteArrayOutputStream p1 = new ByteArrayOutputStream(), p2 = new ByteArrayOutputStream();
        ImageIO.write(img, "png", p1); ImageIO.write(stego, "png", p2);
        put("png_clean", p1.size()); put("png_stego", p2.size()); put("stego_bytes", secret.length); put("capacity_bytes", W * H / 8);
        // odczyt
        byte[] rd = new byte[4]; for (int i = 0; i < 32; i++) { int x = i % W, y = i / W; rd[i / 8] |= (stego.getRGB(x, y) & 1) << (7 - i % 8); }
        int len = java.nio.ByteBuffer.wrap(rd).getInt();
        byte[] msg = new byte[28]; for (int i = 0; i < 28 * 8; i++) { int k = 32 + i, x = k % W, y = k / W; msg[i / 8] |= (stego.getRGB(x, y) & 1) << (7 - i % 8); }
        put("stego_read", "długość=" + len + " początek=" + new String(msg, StandardCharsets.UTF_8));
        // wykrywanie: test chi-kwadrat par wartości (PoV) na kanale niebieskim w pierwszej połowie obrazu
        put("chi_clean", chi(img)); put("chi_stego", chi(stego));
        put("java", System.getProperty("java.version"));
        if (args.length > 0 && args[0].equals("--json")) {
            StringBuilder sb = new StringBuilder("{");
            OUT.forEach((k, v) -> sb.append(q(k)).append(":").append(v).append(","));
            sb.setLength(sb.length() - 1);
            System.out.println(sb.append("}"));
        } else { OUT.forEach((k, v) -> System.out.println(k + " = " + v)); System.out.println("RESULT: OK"); }
        System.exit(0);
    }

    /** Statystyka Westfelda–Pfitzmanna: przy pełnym osadzeniu LSB liczności par (2k, 2k+1) wyrównują się → mała wartość. */
    static double chi(BufferedImage im) {
        long[] h = new long[256];
        for (int y = 0; y < im.getHeight() / 2; y++) for (int x = 0; x < im.getWidth(); x++) h[im.getRGB(x, y) & 0xFF]++;
        double c = 0; int df = 0;
        for (int k = 0; k < 128; k++) { double e = (h[2 * k] + h[2 * k + 1]) / 2.0; if (e > 4) { c += Math.pow(h[2 * k] - e, 2) / e; df++; } }
        return Math.round(c / Math.max(1, df) * 100) / 100.0;   // średni wkład na parę (≈1 dla obrazu, ≈0 przy pełnym LSB)
    }
}
