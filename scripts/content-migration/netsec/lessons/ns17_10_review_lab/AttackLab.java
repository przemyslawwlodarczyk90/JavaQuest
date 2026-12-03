import javax.crypto.BadPaddingException;
import javax.crypto.AEADBadTagException;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.HexFormat;

/**
 * Lab 17/10: wykorzystanie błędów z CryptoBugs.java (JDK 22+ uruchamia program wieloplikowy: java AttackLab.java).
 * 1) ECB: równe PESEL-e i powtarzalne bloki. 2) Stały IV w CBC. 3) Bit-flipping ciasteczka bez MAC (role=user → root).
 * 4) Padding oracle: odszyfrowanie całego ciasteczka bez klucza, tylko z informacji „złe dopełnienie / inny błąd”.
 * 5) Te same próby na CryptoFixed (AES-GCM): każda modyfikacja odrzucona.
 */
public class AttackLab {
    static final HexFormat H = HexFormat.of();
    static void put(String k, Object v) { System.out.println(k + "\t" + String.valueOf(v).replace("\n", "\\n")); }

    static long queries = 0;
    /** Wyrocznia: true, gdy dopełnienie poprawne (aplikacja odpowiada 403 zamiast 500). */
    static boolean oracle(byte[] cookie) {
        queries++;
        try { CryptoBugs.readCookie(cookie); return true; }
        catch (BadPaddingException e) { return false; }
        catch (Exception e) { return true; }
    }

    public static void main(String[] a) throws Exception {
        // 1) ECB
        byte[] p1 = CryptoBugs.encryptPesel("90010112345"), p2 = CryptoBugs.encryptPesel("90010112345"), p3 = CryptoBugs.encryptPesel("90010112346");
        put("ecb_same", Arrays.equals(p1, p2));
        put("ecb_p1", H.formatHex(p1)); put("ecb_p3", H.formatHex(p3));
        byte[] blocks = CryptoBugs.encryptPesel("ADMIN-ADMIN-ADM!ADMIN-ADMIN-ADM!ADMIN-ADMIN-ADM!");
        put("ecb_blocks", H.formatHex(blocks, 0, 16) + " " + H.formatHex(blocks, 16, 32) + " " + H.formatHex(blocks, 32, 48));
        // 2) stały IV
        put("static_iv_same", Arrays.equals(CryptoBugs.encryptReport("raport: wynagrodzenia Q4"), CryptoBugs.encryptReport("raport: wynagrodzenia Q4")));
        // 3) bit-flipping
        String data = "role=user;uid=jkowalski;exp=1767225600";
        byte[] cookie = CryptoBugs.sessionCookie(data);
        byte[] forged = cookie.clone();
        int pos = data.indexOf("role=user") + 5;                   // w pierwszym bloku (IV steruje pierwszym blokiem)
        byte[] want = "root".getBytes(StandardCharsets.UTF_8), have = "user".getBytes(StandardCharsets.UTF_8);
        int blk = pos / 16, off = pos % 16;                        // XOR do bloku poprzedzającego (IV dla bloku 0)
        for (int i = 0; i < 4; i++) forged[blk * 16 + off + i] ^= (byte) (want[i] ^ have[i]);
        put("flip_original", data);
        put("flip_result", CryptoBugs.readCookie(forged));
        put("flip_block", blk + "/" + off);
        // ta sama zmiana w bloku 1 (przez modyfikację C1) psuje blok 0 — widać to po śmieciach na początku
        byte[] f2 = cookie.clone(); f2[16 + 3] ^= 0x01;
        String g2 = CryptoBugs.readCookie(f2);
        put("flip_block1_tail_ok", g2.endsWith("owamski;exp=1767225600"));
        put("flip_block1_head_garbled", !g2.startsWith(data.substring(0, 16)));
        // 4) padding oracle
        byte[] target = CryptoBugs.sessionCookie("user=anowak;role=ksiegowosc;konto=PL61109010140000071219812874");
        long t0 = System.nanoTime();
        byte[] recovered = paddingOracle(target);
        long ms = (System.nanoTime() - t0) / 1_000_000;
        int pad = recovered[recovered.length - 1];
        put("po_plain", new String(recovered, 0, recovered.length - pad, StandardCharsets.UTF_8));
        put("po_blocks", (target.length - 16) / 16);
        put("po_queries", queries);
        put("po_ms", ms);
        put("po_avg_per_byte", Math.round(queries / (double) (target.length - 16)));
        // 5) wersja poprawiona
        CryptoFixed fx = new CryptoFixed(CryptoFixed.newAesKey(), CryptoFixed.newAesKey());
        byte[] aad = "session".getBytes(StandardCharsets.UTF_8);
        byte[] g = fx.encrypt(data.getBytes(StandardCharsets.UTF_8), aad);
        byte[] gf = g.clone(); gf[12 + pos] ^= (byte) ('u' ^ 'a');
        String fixedFlip;
        try { fx.decrypt(gf, aad); fixedFlip = "przyjęte"; } catch (AEADBadTagException e) { fixedFlip = "odrzucone: AEADBadTagException"; }
        put("fixed_flip", fixedFlip);
        put("fixed_same_plain_differs", !Arrays.equals(fx.encrypt(aad, aad), fx.encrypt(aad, aad)));
        put("fixed_index_equal", Arrays.equals(fx.peselIndex("90010112345"), fx.peselIndex("90010112345")));
        put("fixed_token", CryptoFixed.resetToken().length() + " znaków (256 bitów)");
        put("bugs_token", CryptoBugs.resetToken().length() + " znaków (64 bity z LCG, 48 bitów stanu)");
        put("bugs_md5", CryptoBugs.hashPassword("Haslo123!"));
        put("java", System.getProperty("java.version"));
    }

    /** Klasyczny atak Vaudenay (2002): dla każdego bloku odgaduje bajty od końca, modyfikując blok poprzedni. */
    static byte[] paddingOracle(byte[] cookie) {
        int nBlocks = cookie.length / 16;                          // blok 0 = IV
        byte[] out = new byte[cookie.length - 16];
        for (int b = 1; b < nBlocks; b++) {
            byte[] prev = Arrays.copyOfRange(cookie, (b - 1) * 16, b * 16);
            byte[] cur = Arrays.copyOfRange(cookie, b * 16, b * 16 + 16);
            byte[] inter = new byte[16];                           // D_k(C_b)
            for (int i = 15; i >= 0; i--) {
                int padVal = 16 - i;
                byte[] fake = new byte[32];
                for (int j = i + 1; j < 16; j++) fake[j] = (byte) (inter[j] ^ padVal);
                System.arraycopy(cur, 0, fake, 16, 16);
                for (int guess = 0; guess < 256; guess++) {
                    fake[i] = (byte) guess;
                    if (!oracle(fake)) continue;
                    if (padVal == 1) {                             // wyklucz fałszywe 0x02 0x02
                        byte[] chk = fake.clone(); chk[i - 1 < 0 ? 0 : i - 1] ^= 0x01;
                        if (i > 0 && !oracle(chk)) continue;
                    }
                    inter[i] = (byte) (guess ^ padVal);
                    break;
                }
            }
            for (int i = 0; i < 16; i++) out[(b - 1) * 16 + i] = (byte) (inter[i] ^ prev[i]);
        }
        return out;
    }
}
