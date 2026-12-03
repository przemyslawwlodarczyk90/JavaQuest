import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.Mac;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.OAEPParameterSpec;
import javax.crypto.spec.PSource;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.MessageDigest;
import java.security.PrivateKey;
import java.security.SecureRandom;
import java.security.Signature;
import java.security.spec.MGF1ParameterSpec;
import java.util.Base64;

/**
 * Poprawiona wersja CryptoBugs (lekcja 17/10). Klucze przychodzą z KMS/sejfu (17/05, 17/07), hasła — Argon2id
 * przez Spring Security Crypto (17/04), TLS — domyślny TrustManager i weryfikacja hosta (17/08).
 */
public class CryptoFixed {
    static final SecureRandom RNG = new SecureRandom();
    final SecretKey dataKey;          // [B1] z KMS/sejfu, nie z kodu
    final SecretKey blindIndexKey;    // osobny klucz HMAC do wyszukiwania po PESEL (17/06)

    CryptoFixed(SecretKey dataKey, SecretKey blindIndexKey) { this.dataKey = dataKey; this.blindIndexKey = blindIndexKey; }

    static SecretKey newAesKey() throws Exception {
        KeyGenerator g = KeyGenerator.getInstance("AES");
        g.init(256);
        return g.generateKey();
    }

    /** [B2][B3][B4] AES-GCM z losowym 96-bitowym nonce i AAD; nonce || szyfrogram || tag. */
    public byte[] encrypt(byte[] plain, byte[] aad) throws Exception {
        byte[] nonce = new byte[12];
        RNG.nextBytes(nonce);
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(Cipher.ENCRYPT_MODE, dataKey, new GCMParameterSpec(128, nonce));
        c.updateAAD(aad);
        byte[] ct = c.doFinal(plain);
        return ByteBuffer.allocate(12 + ct.length).put(nonce).put(ct).array();
    }

    /** Każda modyfikacja → AEADBadTagException; jeden rodzaj błędu dla klienta (brak wyroczni). */
    public byte[] decrypt(byte[] blob, byte[] aad) throws Exception {
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(Cipher.DECRYPT_MODE, dataKey, new GCMParameterSpec(128, blob, 0, 12));
        c.updateAAD(aad);
        return c.doFinal(blob, 12, blob.length - 12);
    }

    /** Wyszukiwanie po PESEL bez ECB: HMAC jako indeks ślepy. */
    public byte[] peselIndex(String pesel) throws Exception {
        Mac m = Mac.getInstance("HmacSHA256");
        m.init(blindIndexKey);
        return m.doFinal(pesel.getBytes(StandardCharsets.UTF_8));
    }

    /** [B6] Token: 256 bitów z SecureRandom. */
    public static String resetToken() {
        byte[] t = new byte[32];
        RNG.nextBytes(t);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(t);
    }

    /** [B7] Porównanie w czasie stałym. */
    public static boolean checkMac(byte[] expected, byte[] received) {
        return MessageDigest.isEqual(expected, received);
    }

    /** [B8][B9] Ed25519 zamiast RSA 1024 / SHA1withRSA. */
    public static KeyPair signingKeys() throws Exception {
        return KeyPairGenerator.getInstance("Ed25519").generateKeyPair();
    }

    public static byte[] sign(PrivateKey k, byte[] data) throws Exception {
        Signature s = Signature.getInstance("Ed25519");
        s.initSign(k);
        s.update(data);
        return s.sign();
    }

    /** [B13] RSA-OAEP z SHA-256 (gdy RSA jest wymagane). */
    public static byte[] wrapKey(KeyPair rsa3072, byte[] dek) throws Exception {
        Cipher c = Cipher.getInstance("RSA/ECB/OAEPPadding");
        c.init(Cipher.ENCRYPT_MODE, rsa3072.getPublic(),
                new OAEPParameterSpec("SHA-256", "MGF1", MGF1ParameterSpec.SHA256, PSource.PSpecified.DEFAULT));
        return c.doFinal(dek);
    }
}
