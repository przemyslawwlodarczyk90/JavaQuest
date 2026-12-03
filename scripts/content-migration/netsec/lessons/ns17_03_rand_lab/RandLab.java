import javax.crypto.KDF;
import javax.crypto.Mac;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.HKDFParameterSpec;
import javax.crypto.spec.PBEKeySpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Arrays;
import java.util.Base64;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Random;
import java.util.UUID;

/**
 * Lab 17/03: losowość (Random vs SecureRandom), entropia tokenów, HMAC i porównanie w czasie stałym, KDF (PBKDF2, HKDF).
 * Przewidywanie Random dotyczy wyłącznie tokenów wygenerowanych w tym labie — ilustracja, dlaczego PRNG nie nadaje się do sekretów.
 * Uruchom: java RandLab.java [--json]
 */
public class RandLab {
    static final Map<String, String> OUT = new LinkedHashMap<>();
    static final HexFormat HEX = HexFormat.of();
    static String q(String s) { return "\"" + s.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n") + "\""; }
    static void put(String k, Object v) { OUT.put(k, v instanceof String s ? q(s) : String.valueOf(v)); }

    static final long MULT = 0x5DEECE66DL, ADD = 0xBL, MASK = (1L << 48) - 1;

    /** Odtworzenie stanu LCG java.util.Random z jednego nextLong() (górne 32 bity + dolne 32 bity) — 2^16 prób. */
    static long recoverState(long observed) {
        int lo = (int) observed;
        int hi = (int) (observed >>> 32) + (lo < 0 ? 1 : 0);     // nextLong = (a << 32) + b, b ze znakiem: przy b < 0 górna połowa jest o 1 mniejsza
        for (long low16 = 0; low16 < (1 << 16); low16++) {
            long s = (((long) hi) << 16 | low16) & MASK;           // stan po pierwszym next(32)
            long s2 = (s * MULT + ADD) & MASK;
            if ((int) (s2 >>> 16) == lo) return s2;               // stan po drugim next(32)
        }
        return -1;
    }
    static long nextLongFrom(long[] state) {
        state[0] = (state[0] * MULT + ADD) & MASK; int a = (int) (state[0] >>> 16);
        state[0] = (state[0] * MULT + ADD) & MASK; int b = (int) (state[0] >>> 16);
        return ((long) a << 32) + b;
    }

    public static void main(String[] args) throws Exception {
        // 1. „Token resetu hasła” z java.util.Random: obserwujemy własny token i przewidujemy kolejne
        Random weak = new Random();
        long t1 = weak.nextLong();                    // token, który atakujący dostał na własne konto
        long[] tokens = {weak.nextLong(), weak.nextLong(), weak.nextLong()};   // tokeny kolejnych użytkowników
        long t0 = System.nanoTime();
        long st = recoverState(t1);
        put("random_recover_ms", Math.round((System.nanoTime() - t0) / 1e5) / 10.0);
        long[] s = {st};
        StringBuilder pred = new StringBuilder(); int hits = 0;
        for (long t : tokens) { long p = nextLongFrom(s); if (p == t) hits++; pred.append(Long.toHexString(p)).append(p == t ? "=OK " : "≠ "); }
        put("random_observed", Long.toHexString(t1));
        put("random_predicted", pred.toString().trim());
        put("random_hits", hits);
        // Math.random → kod OTP 6 cyfr (ten sam generator, wspólny dla JVM)
        put("math_random_otp", String.format("%06d", (int) (Math.random() * 1_000_000)));
        // 2. SecureRandom: algorytmy
        SecureRandom sr = new SecureRandom();
        put("securerandom_default", sr.getAlgorithm() + " / " + sr.getProvider().getName());
        put("securerandom_strong", SecureRandom.getInstanceStrong().getAlgorithm());
        put("drbg", SecureRandom.getInstance("DRBG").getParameters().toString().replace("\n", " "));
        byte[] tok = new byte[32]; sr.nextBytes(tok);
        put("token_b64url", Base64.getUrlEncoder().withoutPadding().encodeToString(tok));
        put("uuid4", UUID.randomUUID().toString());
        // 3. Entropia i czas zgadywania
        put("entropy_otp6", Math.log(1e6) / Math.log(2));
        put("entropy_uuid4", 122);
        put("entropy_token32", 256);
        put("entropy_pin4", Math.log(1e4) / Math.log(2));
        // 4. HMAC i porównanie w czasie stałym
        byte[] key = new byte[32]; sr.nextBytes(key);
        Mac mac = Mac.getInstance("HmacSHA256"); mac.init(new SecretKeySpec(key, "HmacSHA256"));
        byte[] msg = "user=1001&role=user&exp=1796400000".getBytes(StandardCharsets.UTF_8);
        byte[] tag = mac.doFinal(msg);
        put("hmac_hex", HEX.formatHex(tag));
        byte[] forged = mac.doFinal("user=1001&role=admin&exp=1796400000".getBytes(StandardCharsets.UTF_8));
        put("hmac_forged_differs", !MessageDigest.isEqual(tag, forged));
        // pomiar: porównanie długich tablic — różnica na pierwszym vs ostatnim bajcie
        int N = 1 << 16; byte[] a = new byte[N]; sr.nextBytes(a);
        byte[] early = a.clone(); early[0] ^= 1; byte[] late = a.clone(); late[N - 1] ^= 1;
        long[] r1 = time(() -> Arrays.equals(a, early)), r2 = time(() -> Arrays.equals(a, late));
        long[] r3 = time(() -> MessageDigest.isEqual(a, early)), r4 = time(() -> MessageDigest.isEqual(a, late));
        put("cmp_arrays_early_ns", r1[0]); put("cmp_arrays_late_ns", r2[0]);
        put("cmp_isequal_early_ns", r3[0]); put("cmp_isequal_late_ns", r4[0]);
        // 5. Naiwny „podpis” SHA-256(sekret || dane) vs HMAC
        MessageDigest sha = MessageDigest.getInstance("SHA-256");
        sha.update("sekret".getBytes()); sha.update(msg);
        put("naive_sha_len", sha.digest().length);
        // 6. PBKDF2: czas dla różnych iteracji
        byte[] salt = new byte[16]; sr.nextBytes(salt);
        SecretKeyFactory pbkdf2 = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256");
        pbkdf2.generateSecret(new PBEKeySpec("rozgrzewka".toCharArray(), salt, 50_000, 256));
        StringBuilder pb = new StringBuilder();
        for (int it : new int[]{1_000, 100_000, 600_000}) {
            long t = System.nanoTime();
            pbkdf2.generateSecret(new PBEKeySpec("Lato2026!".toCharArray(), salt, it, 256));
            pb.append(it).append(":").append(Math.round((System.nanoTime() - t) / 1e5) / 10.0).append(";");
        }
        put("pbkdf2_ms", pb.toString());
        // 7. HKDF: z jednego sekretu osobne klucze do różnych celów
        KDF hkdf = KDF.getInstance("HKDF-SHA256");
        byte[] master = new byte[32]; sr.nextBytes(master);
        byte[] kEnc = hkdf.deriveData(HKDFParameterSpec.ofExtract().addIKM(master).addSalt("aplikacja-v1".getBytes()).thenExpand("szyfrowanie pól".getBytes(StandardCharsets.UTF_8), 32));
        byte[] kIdx = hkdf.deriveData(HKDFParameterSpec.ofExtract().addIKM(master).addSalt("aplikacja-v1".getBytes()).thenExpand("blind index pesel".getBytes(StandardCharsets.UTF_8), 32));
        put("hkdf_keys_differ", !Arrays.equals(kEnc, kIdx));
        // 8. Token resetu: w bazie tylko skrót
        String resetToken = Base64.getUrlEncoder().withoutPadding().encodeToString(tok);
        put("reset_db_hash", HEX.formatHex(MessageDigest.getInstance("SHA-256").digest(resetToken.getBytes(StandardCharsets.US_ASCII))).substring(0, 24));
        put("java", System.getProperty("java.version"));
        put("os", System.getProperty("os.name"));
        if (args.length > 0 && args[0].equals("--json")) {
            StringBuilder sb = new StringBuilder("{");
            OUT.forEach((k, v) -> sb.append(q(k)).append(":").append(v).append(","));
            sb.setLength(sb.length() - 1);
            System.out.println(sb.append("}"));
        } else {
            OUT.forEach((k, v) -> System.out.println(k + " = " + v));
            System.out.println("RESULT: OK");
        }
        System.exit(0);
    }

    interface B { boolean run(); }
    static volatile boolean sink;
    /** mediana czasu jednego porównania (ns) z 21 serii po 2000 wywołań, po rozgrzewce */
    static long[] time(B b) {
        for (int i = 0; i < 20000; i++) sink ^= b.run();
        long[] med = new long[21];
        for (int r = 0; r < 21; r++) { long t = System.nanoTime(); for (int i = 0; i < 2000; i++) sink ^= b.run(); med[r] = (System.nanoTime() - t) / 2000; }
        Arrays.sort(med);
        return new long[]{med[10]};
    }
}
