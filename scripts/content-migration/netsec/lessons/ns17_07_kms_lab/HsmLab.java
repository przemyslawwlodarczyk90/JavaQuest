import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import java.math.BigInteger;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.KeyStore;
import java.security.Provider;
import java.security.SecureRandom;
import java.security.Security;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Lab 17/07 (uruchamiany w kontenerze z SoftHSM2): klucz AES generowany w HSM przez PKCS#11 (SunPKCS11), próba eksportu,
 * szyfrowanie wewnątrz HSM, zły PIN; podział sekretu Shamira 3 z 5; polityka rotacji (okresy kryptograficzne i limity użyć).
 * Uruchom: java HsmLab.java <pkcs11.cfg> <PIN>
 */
public class HsmLab {
    static final Map<String, String> OUT = new LinkedHashMap<>();
    static String q(String s) { return "\"" + s.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n") + "\""; }
    static void put(String k, Object v) { OUT.put(k, v instanceof String s ? q(s) : String.valueOf(v)); }
    static final SecureRandom RNG = new SecureRandom();
    static final BigInteger P = BigInteger.TWO.pow(521).subtract(BigInteger.ONE);   // liczba pierwsza Mersenne'a M521

    // ---------- Shamir: f(x) = s + a1 x + a2 x^2 (mod P), udziały (x, f(x))
    static List<BigInteger[]> split(BigInteger secret, int k, int n) {
        List<BigInteger> c = new ArrayList<>(List.of(secret));
        for (int i = 1; i < k; i++) c.add(new BigInteger(520, RNG));
        List<BigInteger[]> shares = new ArrayList<>();
        for (int x = 1; x <= n; x++) {
            BigInteger y = BigInteger.ZERO, bx = BigInteger.valueOf(x);
            for (int i = c.size() - 1; i >= 0; i--) y = y.multiply(bx).add(c.get(i)).mod(P);
            shares.add(new BigInteger[]{bx, y});
        }
        return shares;
    }
    static BigInteger combine(List<BigInteger[]> sh) {
        BigInteger s = BigInteger.ZERO;
        for (int i = 0; i < sh.size(); i++) {
            BigInteger num = BigInteger.ONE, den = BigInteger.ONE;
            for (int j = 0; j < sh.size(); j++) if (i != j) { num = num.multiply(sh.get(j)[0].negate()).mod(P); den = den.multiply(sh.get(i)[0].subtract(sh.get(j)[0])).mod(P); }
            s = s.add(sh.get(i)[1].multiply(num).multiply(den.modInverse(P))).mod(P);
        }
        return s;
    }

    public static void main(String[] args) throws Exception {
        // ---------- 1. HSM przez PKCS#11
        Provider p = Security.getProvider("SunPKCS11").configure(args[0]);
        Security.addProvider(p);
        put("provider", p.getName());
        KeyStore ks = KeyStore.getInstance("PKCS11", p);
        try { ks.load(null, "000000".toCharArray()); put("bad_pin", "zalogowano?!"); }
        catch (Exception e) { Throwable t = e; while (t.getCause() != null) t = t.getCause(); put("bad_pin", t.getClass().getSimpleName() + ": " + t.getMessage()); }
        ks.load(null, args[1].toCharArray());
        KeyGenerator kg = KeyGenerator.getInstance("AES", p);
        kg.init(256);
        SecretKey hsmKey = kg.generateKey();                      // klucz sesyjny w tokenie, domyślnie nieeksportowalny (sensitive)
        put("key_class", hsmKey.getClass().getSimpleName());
        put("key_encoded", hsmKey.getEncoded() == null ? "null — materiał klucza nie opuszcza HSM" : HexFormat.of().formatHex(hsmKey.getEncoded()));
        put("key_format", String.valueOf(hsmKey.getFormat()));
        // zapis trwały w tokenie pod aliasem (wersja klucza)
        ks.setEntry("kek-pesel-v1", new KeyStore.SecretKeyEntry(hsmKey), null);
        put("aliases", String.join(",", Collections.list(ks.aliases())));
        SecretKey stored = (SecretKey) ks.getKey("kek-pesel-v1", null);
        put("stored_encoded_null", stored.getEncoded() == null);
        // szyfrowanie wewnątrz HSM (AES-GCM przez PKCS#11, jeśli token wspiera; inaczej AES-CBC)
        byte[] pt = "klucz-danych-DEK-32-bajty-xxxxx!".getBytes(StandardCharsets.US_ASCII);
        String mode;
        byte[] ct, back;
        try {
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding", p); byte[] iv = new byte[12]; RNG.nextBytes(iv);
            c.init(Cipher.ENCRYPT_MODE, stored, new GCMParameterSpec(128, iv)); ct = c.doFinal(pt);
            Cipher d = Cipher.getInstance("AES/GCM/NoPadding", p); d.init(Cipher.DECRYPT_MODE, stored, new GCMParameterSpec(128, iv)); back = d.doFinal(ct);
            mode = "AES/GCM (w HSM)";
        } catch (Exception e) {
            Cipher c = Cipher.getInstance("AES/CBC/NoPadding", p); byte[] iv = new byte[16]; RNG.nextBytes(iv);
            c.init(Cipher.ENCRYPT_MODE, stored, new javax.crypto.spec.IvParameterSpec(iv)); ct = c.doFinal(pt);
            Cipher d = Cipher.getInstance("AES/CBC/NoPadding", p); d.init(Cipher.DECRYPT_MODE, stored, new javax.crypto.spec.IvParameterSpec(iv)); back = d.doFinal(ct);
            mode = "AES/CBC (w HSM; GCM niedostępny: " + e.getClass().getSimpleName() + ")";
        }
        put("hsm_mode", mode); put("hsm_wrap_ok", new String(back, StandardCharsets.US_ASCII).equals(new String(pt, StandardCharsets.US_ASCII)));
        put("hsm_ct_len", ct.length);
        // wydajność operacji w HSM vs w JVM
        long t = System.nanoTime(); int n = 2000;
        for (int i = 0; i < n; i++) { Cipher c = Cipher.getInstance("AES/CBC/NoPadding", p); c.init(Cipher.ENCRYPT_MODE, stored, new javax.crypto.spec.IvParameterSpec(new byte[16])); c.doFinal(pt); }
        put("hsm_ops_s", Math.round(n / ((System.nanoTime() - t) / 1e9)));
        SecretKey soft = KeyGenerator.getInstance("AES").generateKey();
        t = System.nanoTime();
        for (int i = 0; i < n * 10; i++) { Cipher c = Cipher.getInstance("AES/CBC/NoPadding"); c.init(Cipher.ENCRYPT_MODE, soft, new javax.crypto.spec.IvParameterSpec(new byte[16])); c.doFinal(pt); }
        put("jvm_ops_s", Math.round(n * 10 / ((System.nanoTime() - t) / 1e9)));
        // rotacja: nowa wersja klucza w HSM, stara zostaje do odszyfrowania
        ks.setEntry("kek-pesel-v2", new KeyStore.SecretKeyEntry(kg.generateKey()), null);
        put("aliases_after_rotation", String.join(",", Collections.list(ks.aliases())));

        // ---------- 2. Shamir 3 z 5: klucz awaryjny (escrow) bez jednej osoby znającej całość
        byte[] master = new byte[32]; RNG.nextBytes(master);
        BigInteger s = new BigInteger(1, master);
        List<BigInteger[]> sh = split(s, 3, 5);
        put("shares", sh.size());
        put("share1_prefix", sh.get(0)[1].toString(16).substring(0, 16));
        put("combine_123", combine(List.of(sh.get(0), sh.get(1), sh.get(2))).equals(s));
        put("combine_245", combine(List.of(sh.get(1), sh.get(3), sh.get(4))).equals(s));
        put("combine_12", combine(List.of(sh.get(0), sh.get(1))).equals(s));

        // ---------- 3. polityka rotacji: okres kryptograficzny vs limity użyć
        // AES-GCM z losowym nonce: ≤ 2^32 szyfrowań na klucz (NIST SP 800-38D)
        String[][] types = {
            {"DEK PESEL w bazie (AES-GCM)", "500000000", "365"},      // szyfrowań/rok, okres polityki (dni)
            {"Klucz podpisu JWT (ES256)", "0", "90"},
            {"Klucz HMAC webhooków", "0", "180"},
            {"Klucz TLS serwera (certyfikat)", "0", "47"}};
        StringBuilder pol = new StringBuilder();
        for (String[] ty : types) {
            long perYear = Long.parseLong(ty[1]); int days = Integer.parseInt(ty[2]);
            String limit = perYear > 0 ? String.format("limit 2^32 osiągnięty po %.1f dniach", Math.pow(2, 32) / perYear * 365) : "brak limitu użyć";
            pol.append(ty[0]).append("|").append(days).append("|").append(limit).append(";");
        }
        put("policy", pol.toString());
        put("java", System.getProperty("java.version"));
        StringBuilder sb = new StringBuilder("{");
        OUT.forEach((k, v) -> sb.append(q(k)).append(":").append(v).append(","));
        sb.setLength(sb.length() - 1);
        System.out.println(sb.append("}"));
        System.exit(0);
    }
}
