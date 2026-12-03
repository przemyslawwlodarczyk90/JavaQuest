import javax.crypto.AEADBadTagException;
import javax.crypto.BadPaddingException;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.ChaCha20ParameterSpec;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.Base64;
import java.util.HashSet;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Build Lab 17/01: szyfrowanie pola w bazie AES-GCM (losowy nonce, AAD z kontekstem wiersza) i porównanie trybów.
 * Klucze są stałe (deterministyczny wynik labu) — w aplikacji klucz pochodzi z KMS/keystore (17/07).
 * Uruchom: java AeadLab.java [--json]
 */
public class AeadLab {
    static final SecureRandom RNG = new SecureRandom();
    static final HexFormat HEX = HexFormat.of();
    static final SecretKey KEY = new SecretKeySpec(HEX.parseHex("000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f"), "AES");
    static final byte VERSION = 1;
    static final int KEY_ID = 7;

    /** Format pola: wersja(1) | id klucza(4) | nonce(12) | szyfrogram + tag(16), w bazie jako Base64. */
    static String encryptField(String plain, String aad) throws Exception {
        byte[] nonce = new byte[12];
        RNG.nextBytes(nonce);
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(Cipher.ENCRYPT_MODE, KEY, new GCMParameterSpec(128, nonce));
        c.updateAAD(aad.getBytes(StandardCharsets.UTF_8));
        byte[] ct = c.doFinal(plain.getBytes(StandardCharsets.UTF_8));
        return Base64.getEncoder().encodeToString(ByteBuffer.allocate(1 + 4 + 12 + ct.length).put(VERSION).putInt(KEY_ID).put(nonce).put(ct).array());
    }

    static String decryptField(String stored, String aad) throws Exception {
        ByteBuffer b = ByteBuffer.wrap(Base64.getDecoder().decode(stored));
        if (b.get() != VERSION) throw new IllegalStateException("nieznana wersja");
        if (b.getInt() != KEY_ID) throw new IllegalStateException("nieznany klucz");
        byte[] nonce = new byte[12];
        b.get(nonce);
        byte[] ct = new byte[b.remaining()];
        b.get(ct);
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(Cipher.DECRYPT_MODE, KEY, new GCMParameterSpec(128, nonce));
        c.updateAAD(aad.getBytes(StandardCharsets.UTF_8));
        return new String(c.doFinal(ct), StandardCharsets.UTF_8);
    }

    static int repeatedBlocks(byte[] ct) {
        Set<String> seen = new HashSet<>();
        int rep = 0;
        for (int i = 0; i + 16 <= ct.length; i += 16) if (!seen.add(HEX.formatHex(ct, i, i + 16))) rep++;
        return rep;
    }

    static String q(String s) { return "\"" + s.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n") + "\""; }

    public static void main(String[] args) throws Exception {
        Map<String, String> out = new LinkedHashMap<>();
        // 1. Pole w „bazie”: trzy wiersze tabeli klientów, AAD = tabela|kolumna|id wiersza
        String[][] rows = {{"1001", "85010112345"}, {"1002", "92072254321"}, {"1003", "85010112345"}};
        List<String> stored = new ArrayList<>();
        for (String[] r : rows) stored.add(encryptField(r[1], "klient|pesel|" + r[0]));
        out.put("stored0", q(stored.get(0)));
        out.put("stored_len", String.valueOf(stored.get(0).length()));
        out.put("raw_len", String.valueOf(Base64.getDecoder().decode(stored.get(0)).length));
        out.put("same_plain_diff_ct", String.valueOf(!stored.get(0).equals(stored.get(2))));
        out.put("roundtrip", q(decryptField(stored.get(0), "klient|pesel|1001")));
        // 2. Manipulacja: zmiana jednego bitu szyfrogramu
        byte[] raw = Base64.getDecoder().decode(stored.get(0));
        raw[raw.length - 20] ^= 0x01;
        String tampered = Base64.getEncoder().encodeToString(raw);
        try { decryptField(tampered, "klient|pesel|1001"); out.put("tamper", q("ODSZYFROWANO?!")); }
        catch (AEADBadTagException e) { out.put("tamper", q(e.getClass().getSimpleName() + ": " + e.getMessage())); }
        // 3. Podmiana szyfrogramu między wierszami (AAD z id wiersza)
        try { decryptField(stored.get(1), "klient|pesel|1001"); out.put("swap", q("ODSZYFROWANO?!")); }
        catch (AEADBadTagException e) { out.put("swap", q(e.getClass().getSimpleName())); }
        // 4. ECB vs CBC vs GCM na danych z powtórzeniami (rekord 16 B powtórzony 8 razy)
        byte[] pattern = "STATUS=AKTYWNY;;".repeat(8).getBytes(StandardCharsets.US_ASCII);
        Cipher ecb = Cipher.getInstance("AES/ECB/NoPadding"); ecb.init(Cipher.ENCRYPT_MODE, KEY);
        Cipher cbc = Cipher.getInstance("AES/CBC/NoPadding"); byte[] iv = new byte[16]; RNG.nextBytes(iv); cbc.init(Cipher.ENCRYPT_MODE, KEY, new IvParameterSpec(iv));
        out.put("ecb_repeats", String.valueOf(repeatedBlocks(ecb.doFinal(pattern))));
        out.put("cbc_repeats", String.valueOf(repeatedBlocks(cbc.doFinal(pattern))));
        out.put("blocks", String.valueOf(pattern.length / 16));
        // 5. Domyślne „AES” w SunJCE
        Cipher def = Cipher.getInstance("AES");
        def.init(Cipher.ENCRYPT_MODE, KEY);
        byte[] d1 = def.doFinal(pattern);
        out.put("default_alg", q(def.getAlgorithm() + " → provider " + def.getProvider().getName()));
        out.put("default_iv_null", String.valueOf(def.getIV() == null));
        out.put("default_repeats", String.valueOf(repeatedBlocks(d1)));
        // 6. CTR bez integralności: zmiana kwoty przelewu przez XOR na szyfrogramie
        byte[] ctrIv = new byte[16]; RNG.nextBytes(ctrIv);
        String transfer = "KWOTA=000100;KONTO=PL61109010140000071219812874";
        Cipher ctr = Cipher.getInstance("AES/CTR/NoPadding"); ctr.init(Cipher.ENCRYPT_MODE, KEY, new IvParameterSpec(ctrIv));
        byte[] ctrCt = ctr.doFinal(transfer.getBytes(StandardCharsets.US_ASCII));
        byte[] delta = new byte[ctrCt.length];
        byte[] want = "KWOTA=900100".getBytes(StandardCharsets.US_ASCII), have = "KWOTA=000100".getBytes(StandardCharsets.US_ASCII);
        for (int i = 0; i < want.length; i++) delta[i] = (byte) (want[i] ^ have[i]);
        for (int i = 0; i < ctrCt.length; i++) ctrCt[i] ^= delta[i];
        Cipher ctrD = Cipher.getInstance("AES/CTR/NoPadding"); ctrD.init(Cipher.DECRYPT_MODE, KEY, new IvParameterSpec(ctrIv));
        out.put("ctr_tampered", q(new String(ctrD.doFinal(ctrCt), StandardCharsets.US_ASCII)));
        // 7. CBC z PKCS#5: różne komunikaty błędów przy manipulacji (wyciek informacji typu padding oracle — w zarysie)
        Cipher cbcP = Cipher.getInstance("AES/CBC/PKCS5Padding"); byte[] iv2 = new byte[16]; RNG.nextBytes(iv2);
        cbcP.init(Cipher.ENCRYPT_MODE, KEY, new IvParameterSpec(iv2));
        byte[] cbcCt = cbcP.doFinal("SALDO=12345,67 PLN".getBytes(StandardCharsets.US_ASCII));
        int padErr = 0, okGarbage = 0;
        for (int v = 0; v < 256; v++) {
            byte[] m = cbcCt.clone(); m[m.length - 17] = (byte) v;      // ostatni bajt poprzedniego bloku
            Cipher dd = Cipher.getInstance("AES/CBC/PKCS5Padding"); dd.init(Cipher.DECRYPT_MODE, KEY, new IvParameterSpec(iv2));
            try { dd.doFinal(m); okGarbage++; } catch (BadPaddingException e) { padErr++; }
        }
        out.put("cbc_pad_errors", String.valueOf(padErr));
        out.put("cbc_pad_ok", String.valueOf(okGarbage));
        // 8. Powtórzony nonce w GCM: XOR szyfrogramów = XOR tekstów jawnych
        byte[] fixedNonce = new byte[12];
        Cipher g1 = Cipher.getInstance("AES/GCM/NoPadding"); g1.init(Cipher.ENCRYPT_MODE, KEY, new GCMParameterSpec(128, fixedNonce));
        byte[] p1 = "PESEL=85010112345".getBytes(StandardCharsets.US_ASCII), p2 = "PESEL=92072254321".getBytes(StandardCharsets.US_ASCII);
        byte[] c1 = g1.doFinal(p1);
        Cipher g2 = Cipher.getInstance("AES/GCM/NoPadding");
        try { g2.init(Cipher.ENCRYPT_MODE, KEY, new GCMParameterSpec(128, fixedNonce)); }
        catch (Exception e) { /* różne obiekty Cipher — JDK nie wykryje powtórki między nimi */ }
        byte[] c2 = g2.doFinal(p2);
        byte[] rec = new byte[p2.length];
        for (int i = 0; i < p2.length; i++) rec[i] = (byte) (c1[i] ^ c2[i] ^ p1[i]);
        out.put("nonce_reuse_recovered", q(new String(rec, StandardCharsets.US_ASCII)));
        try { g1.init(Cipher.ENCRYPT_MODE, KEY, new GCMParameterSpec(128, fixedNonce)); out.put("jdk_same_obj_reuse", q("dozwolone?!")); }
        catch (Exception e) { out.put("jdk_same_obj_reuse", q(e.getClass().getSimpleName() + ": " + e.getMessage())); }
        // 9. ChaCha20-Poly1305
        SecretKey ck = new SecretKeySpec(HEX.parseHex("1f1e1d1c1b1a191817161514131211100f0e0d0c0b0a09080706050403020100"), "ChaCha20");
        byte[] cn = new byte[12]; RNG.nextBytes(cn);
        Cipher cc = Cipher.getInstance("ChaCha20-Poly1305"); cc.init(Cipher.ENCRYPT_MODE, ck, new IvParameterSpec(cn));
        cc.updateAAD("klient|pesel|1001".getBytes(StandardCharsets.UTF_8));
        byte[] cct = cc.doFinal("85010112345".getBytes(StandardCharsets.UTF_8));
        out.put("chacha_len", String.valueOf(cct.length));
        // 10. Wydajność: 64 MB w blokach 1 MB
        byte[] buf = new byte[1 << 20]; RNG.nextBytes(buf);
        for (String alg : new String[]{"AES/GCM/NoPadding", "ChaCha20-Poly1305", "AES/CBC/PKCS5Padding"}) {
            double best = 0;
            for (int rep = 0; rep < 14; rep++) {   // pierwsze przebiegi rozgrzewają JIT (intrinsics AES/GHASH kompilują się późno)
                long t = System.nanoTime();
                for (int i = 0; i < 64; i++) {
                    byte[] n = new byte[alg.startsWith("AES/CBC") ? 16 : 12]; RNG.nextBytes(n);
                    Cipher x = Cipher.getInstance(alg);
                    if (alg.startsWith("AES/GCM")) x.init(Cipher.ENCRYPT_MODE, KEY, new GCMParameterSpec(128, n));
                    else if (alg.startsWith("ChaCha")) x.init(Cipher.ENCRYPT_MODE, ck, new IvParameterSpec(n));
                    else x.init(Cipher.ENCRYPT_MODE, KEY, new IvParameterSpec(n));
                    x.doFinal(buf);
                }
                if (rep >= 8) best = Math.max(best, 64.0 / ((System.nanoTime() - t) / 1e9));
            }
            out.put("mbps_" + alg.split("/")[0].replace("-", "_") + (alg.contains("CBC") ? "_CBC" : ""), String.valueOf(Math.round(best)));
        }
        out.put("java", q(System.getProperty("java.version")));
        // 11. Granica GCM z losowym nonce: P(kolizja) ≈ n² / 2^97
        out.put("p_collision_2_32", String.valueOf(Math.pow(2, 64) / Math.pow(2, 97)));
        if (args.length > 0 && args[0].equals("--json")) {
            StringBuilder sb = new StringBuilder("{");
            out.forEach((k, v) -> sb.append(q(k)).append(":").append(v).append(","));
            sb.setLength(sb.length() - 1);
            System.out.println(sb.append("}"));
        } else {
            out.forEach((k, v) -> System.out.println(k + " = " + v));
            System.out.println("RESULT: OK");
        }
        System.exit(0);
    }
}
