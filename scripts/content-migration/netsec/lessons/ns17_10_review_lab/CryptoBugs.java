import javax.crypto.Cipher;
import javax.crypto.SecretKey;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.PBEKeySpec;
import javax.crypto.spec.SecretKeySpec;
import javax.net.ssl.HttpsURLConnection;
import javax.net.ssl.SSLContext;
import javax.net.ssl.TrustManager;
import javax.net.ssl.X509TrustManager;
import java.nio.charset.StandardCharsets;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.MessageDigest;
import java.security.PrivateKey;
import java.security.SecureRandom;
import java.security.Signature;
import java.security.cert.X509Certificate;
import java.util.Arrays;
import java.util.HexFormat;
import java.util.Random;

/**
 * Kod do przeglądu w lekcji 17/10 — CELOWO PODATNY. Każdy błąd oznaczony [Bn] występuje w realnych projektach.
 * Nie kopiuj do produkcji; poprawiona wersja: CryptoFixed.java.
 */
public class CryptoBugs {
    static final byte[] KEY = "Lab17-SekretKey!".getBytes(StandardCharsets.UTF_8);      // [B1] klucz w kodzie
    static final byte[] IV = new byte[16];                                                // [B2] stały IV (zera)

    /** [B3] ECB: równe PESEL-e → równe szyfrogramy, widać wzorce. */
    public static byte[] encryptPesel(String pesel) throws Exception {
        Cipher c = Cipher.getInstance("AES/ECB/PKCS5Padding");
        c.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(KEY, "AES"));
        return c.doFinal(pesel.getBytes(StandardCharsets.UTF_8));
    }

    /** [B2] CBC ze stałym IV: ten sam raport → ten sam szyfrogram. */
    public static byte[] encryptReport(String text) throws Exception {
        Cipher c = Cipher.getInstance("AES/CBC/PKCS5Padding");
        c.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(KEY, "AES"), new IvParameterSpec(IV));
        return c.doFinal(text.getBytes(StandardCharsets.UTF_8));
    }

    /** [B4] Ciasteczko sesji: AES-CBC z losowym IV, ale BEZ MAC — modyfikowalne i podatne na padding oracle. */
    public static byte[] sessionCookie(String data) throws Exception {
        byte[] iv = new byte[16];
        new SecureRandom().nextBytes(iv);
        Cipher c = Cipher.getInstance("AES/CBC/PKCS5Padding");
        c.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(KEY, "AES"), new IvParameterSpec(iv));
        byte[] ct = c.doFinal(data.getBytes(StandardCharsets.UTF_8));
        byte[] out = new byte[16 + ct.length];
        System.arraycopy(iv, 0, out, 0, 16);
        System.arraycopy(ct, 0, out, 16, ct.length);
        return out;
    }

    /** Odczyt ciasteczka; BadPaddingException → w aplikacji HTTP 500, inne błędy → 403: wyrocznia dopełnienia. */
    public static String readCookie(byte[] cookie) throws Exception {
        Cipher c = Cipher.getInstance("AES/CBC/PKCS5Padding");
        c.init(Cipher.DECRYPT_MODE, new SecretKeySpec(KEY, "AES"), new IvParameterSpec(Arrays.copyOf(cookie, 16)));
        return new String(c.doFinal(cookie, 16, cookie.length - 16), StandardCharsets.UTF_8);
    }

    /** [B5] MD5 bez soli dla haseł. */
    public static String hashPassword(String password) throws Exception {
        return HexFormat.of().formatHex(MessageDigest.getInstance("MD5").digest(password.getBytes(StandardCharsets.UTF_8)));
    }

    /** [B6] Token resetu hasła z java.util.Random. */
    public static String resetToken() {
        return Long.toHexString(new Random().nextLong());
    }

    /** [B7] Porównanie MAC w czasie zależnym od danych. */
    public static boolean checkMac(byte[] expected, byte[] received) {
        return Arrays.equals(expected, received);
    }

    /** [B8] RSA 1024. */
    public static KeyPair rsaKeys() throws Exception {
        KeyPairGenerator g = KeyPairGenerator.getInstance("RSA");
        g.initialize(1024);
        return g.generateKeyPair();
    }

    /** [B9] Podpis SHA-1. */
    public static byte[] signLegacy(PrivateKey k, byte[] data) throws Exception {
        Signature s = Signature.getInstance("SHA1withRSA");
        s.initSign(k);
        s.update(data);
        return s.sign();
    }

    /** [B10] PBKDF2 z 1000 iteracjami. */
    public static SecretKey deriveKey(char[] password, byte[] salt) throws Exception {
        PBEKeySpec spec = new PBEKeySpec(password, salt, 1000, 128);
        return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA1").generateSecret(spec);
    }

    /** [B11] TrustManager akceptujący każdy certyfikat. */
    public static SSLContext trustAll() throws Exception {
        TrustManager[] tm = {new X509TrustManager() {
            public void checkClientTrusted(X509Certificate[] chain, String authType) { }
            public void checkServerTrusted(X509Certificate[] chain, String authType) { }
            public X509Certificate[] getAcceptedIssuers() { return new X509Certificate[0]; }
        }};
        SSLContext ctx = SSLContext.getInstance("TLS");
        ctx.init(null, tm, null);
        return ctx;
    }

    /** [B12] Wyłączona weryfikacja nazwy hosta. */
    public static void insecure(HttpsURLConnection conn) {
        conn.setHostnameVerifier((host, session) -> true);
    }

    /** [B13] RSA bez OAEP (PKCS#1 v1.5 do szyfrowania). */
    public static byte[] wrapKey(KeyPair kp, byte[] dek) throws Exception {
        Cipher c = Cipher.getInstance("RSA/ECB/PKCS1Padding");
        c.init(Cipher.ENCRYPT_MODE, kp.getPublic());
        return c.doFinal(dek);
    }

    /** [B14] DES w „starym module”. */
    public static byte[] legacyDes(byte[] key8, byte[] data) throws Exception {
        Cipher c = Cipher.getInstance("DES");
        c.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(key8, "DES"));
        return c.doFinal(data);
    }
}
