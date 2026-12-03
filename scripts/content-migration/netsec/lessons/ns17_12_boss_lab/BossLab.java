import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.Mac;
import javax.crypto.SecretKey;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.PBEKeySpec;
import javax.crypto.spec.SecretKeySpec;
import javax.net.ssl.KeyManagerFactory;
import javax.net.ssl.SSLContext;
import javax.net.ssl.SSLServerSocket;
import javax.net.ssl.SSLSocket;
import javax.net.ssl.TrustManager;
import javax.net.ssl.TrustManagerFactory;
import javax.net.ssl.X509TrustManager;
import java.io.BufferedReader;
import java.io.FileInputStream;
import java.io.InputStreamReader;
import java.net.InetAddress;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.KeyStore;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.security.Signature;
import java.security.cert.X509Certificate;
import java.util.ArrayList;
import java.util.Base64;
import java.util.HashMap;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.Random;

/**
 * Boss Lab 17/12: audyt kryptograficzny usługi „MedPortal” (fikcyjna przychodnia). JDK 25, bez bibliotek.
 * Wersja podatna (V) i poprawiona (F); te same ataki na obie:
 *  F1 JWT HS256 ze słabym sekretem → złamanie słownikiem i token ADMIN,
 *  F2 hasła SHA-256 bez soli → łamanie słownikiem całej bazy,
 *  F3 PESEL i rozpoznanie szyfrowane AES-CTR ze stałym nonce → odszyfrowanie wszystkich rekordów z jednego znanego,
 *  F4 klient API partnera z TrustManagerem „ufaj wszystkim” → MITM i przechwycenie klucza API.
 * Uruchom: java -Dstdout.encoding=UTF-8 BossLab.java <katalog roboczy>
 */
public class BossLab {
    static final HexFormat H = HexFormat.of();
    static final Base64.Encoder B64 = Base64.getUrlEncoder().withoutPadding();
    static final Base64.Decoder D64 = Base64.getUrlDecoder();
    static void put(String k, Object v) { System.out.println(k + "\t" + String.valueOf(v).replace("\n", "\\n")); }

    // ---------- dane ----------
    static final String[] COMMON = ("123456,password,qwerty,haslo,haslo123,zaq12wsx,polska,kochanie,monika,marcin,lato2025,zima2026,"
            + "qwerty123,1qaz2wsx,agnieszka,mateusz,dragon,football,111111,123456789,abc123,piotrek,misiaczek,kasia123,"
            + "Haslo123!,Lato2026!,Wiosna2026,Warszawa1,Krakow2025,admin123,medportal,przychodnia,lekarz1,pacjent1").split(",");
    static final String[] NAMES = {"Kowalski", "Nowak", "Wiśniewska", "Wójcik", "Kamińska", "Lewandowski", "Zielińska", "Szymański", "Woźniak", "Dąbrowska"};
    static final String[] DIAG = {"nadciśnienie tętnicze", "cukrzyca typu 2", "astma oskrzelowa", "depresja", "kontrola okresowa", "alergia sezonowa", "niedoczynność tarczycy", "migrena"};

    static String pesel(Random r) {
        int y = 50 + r.nextInt(50), m = 1 + r.nextInt(12), d = 1 + r.nextInt(28);
        String s = String.format("%02d%02d%02d%04d", y, m, d, r.nextInt(10000));
        int[] w = {1, 3, 7, 9, 1, 3, 7, 9, 1, 3}; int sum = 0;
        for (int i = 0; i < 10; i++) sum += (s.charAt(i) - '0') * w[i];
        return s + (10 - sum % 10) % 10;
    }
    static boolean peselValid(String s) {
        if (!s.matches("\\d{11}")) return false;
        int[] w = {1, 3, 7, 9, 1, 3, 7, 9, 1, 3}; int sum = 0;
        for (int i = 0; i < 10; i++) sum += (s.charAt(i) - '0') * w[i];
        return (10 - sum % 10) % 10 == s.charAt(10) - '0';
    }

    record User(String login, String password) {}
    record Patient(int id, String plain) {}

    public static void main(String[] a) throws Exception {
        Path work = Path.of(a.length > 0 ? a[0] : "bosswork"); Files.createDirectories(work);
        Random r = new Random(1712);
        List<User> users = new ArrayList<>();
        SecureRandom sr = new SecureRandom();
        for (int i = 0; i < 300; i++) {
            String pw = r.nextInt(100) < 62 ? COMMON[r.nextInt(COMMON.length)] : B64.encodeToString(sr.generateSeed(12));
            users.add(new User("u" + i, pw));
        }
        List<Patient> pats = new ArrayList<>();
        String auditor = "90010112345;Audytor Testowy;kontrola okresowa — wizyta profilaktyczna u lekarza rodzinnego";
        pats.add(new Patient(0, auditor));
        for (int i = 1; i <= 400; i++) pats.add(new Patient(i, pesel(r) + ";" + NAMES[r.nextInt(NAMES.length)] + ";" + DIAG[r.nextInt(DIAG.length)]));
        put("users", users.size()); put("patients", pats.size());

        f1(); f2(users); f3(pats); f4(work);
        put("java", System.getProperty("java.version"));
    }

    // ---------- F1: JWT HS256 ze słabym sekretem ----------
    static String hs256(byte[] key, String data) throws Exception {
        Mac m = Mac.getInstance("HmacSHA256"); m.init(new SecretKeySpec(key, "HmacSHA256"));
        return B64.encodeToString(m.doFinal(data.getBytes(StandardCharsets.US_ASCII)));
    }
    static String jwt(byte[] key, String payload) throws Exception {
        String h = B64.encodeToString("{\"alg\":\"HS256\",\"typ\":\"JWT\"}".getBytes(StandardCharsets.UTF_8));
        String p = B64.encodeToString(payload.getBytes(StandardCharsets.UTF_8));
        return h + "." + p + "." + hs256(key, h + "." + p);
    }
    static boolean verifyHs(byte[] key, String token) throws Exception {
        int i = token.lastIndexOf('.');
        return MessageDigest.isEqual(hs256(key, token.substring(0, i)).getBytes(StandardCharsets.US_ASCII), token.substring(i + 1).getBytes(StandardCharsets.US_ASCII));
    }
    static List<String> secretCandidates() {
        String[] base = {"secret", "jwt", "token", "medportal", "MedPortal", "przychodnia", "admin", "changeme", "key", "portal", "medic", "zdrowie", "spring", "app", "api"};
        String[] suf = {"", "1", "123", "!", "_key", "-secret", "_jwt", "2023", "2024", "2025", "2026", "!2024", "#2024", "_2024", ".2024"};
        List<String> c = new ArrayList<>();
        for (String b : base) for (String s : suf) for (String b2 : new String[]{b, b.toUpperCase()}) for (int n = 0; n < 40; n++) c.add(b2 + s + (n == 0 ? "" : String.valueOf(n)));
        return c;
    }
    static Object[] crackJwt(String token) throws Exception {
        int i = token.lastIndexOf('.'); String data = token.substring(0, i), sig = token.substring(i + 1);
        List<String> cand = secretCandidates();
        long t0 = System.nanoTime(); int tries = 0;
        Mac m = Mac.getInstance("HmacSHA256");
        byte[] dataB = data.getBytes(StandardCharsets.US_ASCII), sigB = D64.decode(sig);
        for (String s : cand) {
            tries++;
            m.init(new SecretKeySpec(s.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            if (MessageDigest.isEqual(m.doFinal(dataB), sigB)) return new Object[]{s, tries, (System.nanoTime() - t0) / 1_000_000, cand.size()};
        }
        return new Object[]{null, tries, (System.nanoTime() - t0) / 1_000_000, cand.size()};
    }
    static void f1() throws Exception {
        byte[] weak = "medportal2024".getBytes(StandardCharsets.UTF_8);
        String userToken = jwt(weak, "{\"sub\":\"audytor\",\"role\":\"PATIENT\",\"exp\":1798761600}");
        Object[] c = crackJwt(userToken);
        put("f1_candidates", c[3]); put("f1_secret", c[0]); put("f1_tries", c[1]); put("f1_ms", c[2]);
        String forged = jwt(((String) c[0]).getBytes(StandardCharsets.UTF_8), "{\"sub\":\"audytor\",\"role\":\"ADMIN\",\"exp\":1798761600}");
        put("f1_forged_accepted", verifyHs(weak, forged));
        put("f1_forged_payload", new String(D64.decode(forged.split("\\.")[1]), StandardCharsets.UTF_8));
        // F: losowy 256-bitowy sekret z KMS (albo podpis asymetryczny Ed25519 — sekret do podpisywania tylko u wystawcy)
        byte[] strong = new byte[32]; new SecureRandom().nextBytes(strong);
        Object[] c2 = crackJwt(jwt(strong, "{\"sub\":\"audytor\",\"role\":\"PATIENT\"}"));
        put("f1_fixed_cracked", c2[0] != null);
        put("f1_fixed_space", "2^256");
        KeyPair ed = KeyPairGenerator.getInstance("Ed25519").generateKeyPair();
        Signature s = Signature.getInstance("Ed25519"); s.initSign(ed.getPrivate()); s.update("x".getBytes()); s.sign();
        put("f1_fixed_alg", "EdDSA (Ed25519), kid w nagłówku, JWKS");
    }

    // ---------- F2: hasła ----------
    static void f2(List<User> users) throws Exception {
        MessageDigest sha = MessageDigest.getInstance("SHA-256");
        Map<String, List<String>> db = new HashMap<>();
        for (User u : users) db.computeIfAbsent(H.formatHex(sha.digest(u.password().getBytes(StandardCharsets.UTF_8))), k -> new ArrayList<>()).add(u.login());
        put("f2_unique_hashes", db.size());
        int maxSame = db.values().stream().mapToInt(List::size).max().orElse(0);
        put("f2_max_same_hash", maxSame);
        // atak: słownik (tu: lista popularnych haseł + warianty) — jeden skrót na kandydata łamie WSZYSTKICH użytkowników naraz
        List<String> dict = new ArrayList<>();
        for (String w : COMMON) { dict.add(w); dict.add(w + "1"); dict.add(w + "!"); dict.add(Character.toUpperCase(w.charAt(0)) + w.substring(1)); }
        for (int i = 0; i < 200_000; i++) dict.add("pw" + i);         // obciążenie: realne słowniki mają miliony haseł
        long t0 = System.nanoTime(); int cracked = 0;
        for (String w : dict) { List<String> who = db.get(H.formatHex(sha.digest(w.getBytes(StandardCharsets.UTF_8)))); if (who != null) cracked += who.size(); }
        long ns = System.nanoTime() - t0;
        put("f2_dict", dict.size()); put("f2_cracked", cracked); put("f2_ms", ns / 1_000_000);
        put("f2_rate", Math.round(dict.size() / (ns / 1e9)));
        // F: PBKDF2-HMAC-SHA256, 600 000 iteracji, sól 16 B (JDK); docelowo Argon2id (17/04)
        SecretKeyFactory f = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256");
        byte[] salt = new byte[16]; new SecureRandom().nextBytes(salt);
        f.generateSecret(new PBEKeySpec("rozgrzewka".toCharArray(), salt, 600_000, 256));
        long t1 = System.nanoTime(); int n = 5;
        for (int i = 0; i < n; i++) f.generateSecret(new PBEKeySpec(COMMON[i].toCharArray(), salt, 600_000, 256));
        double ms = (System.nanoTime() - t1) / 1e6 / n;
        put("f2_fixed_ms_per_hash", String.format(java.util.Locale.ROOT, "%.0f", ms));
        // czas tego samego ataku: dla każdego użytkownika osobno (sól), każdy kandydat po ms
        double hours = users.size() * (double) dict.size() * ms / 1000 / 3600;
        put("f2_fixed_attack_hours_1core", String.format(java.util.Locale.ROOT, "%.0f", hours));
    }

    // ---------- F3: AES-CTR ze stałym nonce ----------
    static void f3(List<Patient> pats) throws Exception {
        SecretKey k = KeyGenerator.getInstance("AES").generateKey();
        byte[] nonce = new byte[16];                                   // stały licznik początkowy dla wszystkich rekordów
        List<byte[]> dump = new ArrayList<>();
        for (Patient p : pats) {
            Cipher c = Cipher.getInstance("AES/CTR/NoPadding"); c.init(Cipher.ENCRYPT_MODE, k, new IvParameterSpec(nonce));
            dump.add(c.doFinal(p.plain().getBytes(StandardCharsets.UTF_8)));
        }
        Object[] res = xorAttack(dump, pats.get(0).plain().getBytes(StandardCharsets.UTF_8));
        put("f3_keystream_len", res[0]); put("f3_pesel_valid", res[1]); put("f3_full_records", res[2]); put("f3_sample", res[3]); put("f3_ms", res[4]);
        // F: AES-GCM, losowy 96-bitowy nonce, AAD = id rekordu
        List<byte[]> dump2 = new ArrayList<>();
        for (Patient p : pats) {
            byte[] nn = new byte[12]; new SecureRandom().nextBytes(nn);
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding"); c.init(Cipher.ENCRYPT_MODE, k, new GCMParameterSpec(128, nn));
            c.updateAAD(("patient:" + p.id()).getBytes(StandardCharsets.UTF_8));
            dump2.add(ByteBuffer.allocate(12 + p.plain().length() * 3).put(nn).put(c.doFinal(p.plain().getBytes(StandardCharsets.UTF_8))).array());
        }
        List<byte[]> ct2 = dump2.stream().map(x -> java.util.Arrays.copyOfRange(x, 12, x.length)).toList();
        Object[] res2 = xorAttack(ct2, pats.get(0).plain().getBytes(StandardCharsets.UTF_8));
        put("f3_fixed_pesel_valid", res2[1]);
        // przestawienie szyfrogramu do innego rekordu (podmiana danych pacjentów) — AAD = id rekordu
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        byte[] blob = dump2.get(5);
        c.init(Cipher.DECRYPT_MODE, k, new GCMParameterSpec(128, blob, 0, 12));
        c.updateAAD("patient:6".getBytes(StandardCharsets.UTF_8));
        String swap;
        try { c.doFinal(blob, 12, pats.get(5).plain().getBytes(StandardCharsets.UTF_8).length + 16); swap = "przyjęte"; }
        catch (javax.crypto.AEADBadTagException e) { swap = "odrzucone: AEADBadTagException"; }
        put("f3_fixed_swap", swap);
    }
    /** Znany tekst jawny (własny rekord audytora) → strumień klucza → XOR z każdym rekordem. */
    static Object[] xorAttack(List<byte[]> dump, byte[] known) {
        long t0 = System.nanoTime();
        byte[] ks = new byte[known.length];
        for (int i = 0; i < known.length; i++) ks[i] = (byte) (dump.get(0)[i] ^ known[i]);
        int valid = 0, full = 0; String sample = "";
        for (int j = 1; j < dump.size(); j++) {
            byte[] c = dump.get(j); int L = Math.min(c.length, ks.length);
            byte[] p = new byte[L];
            for (int i = 0; i < L; i++) p[i] = (byte) (c[i] ^ ks[i]);
            String s = new String(p, StandardCharsets.UTF_8);
            if (s.length() >= 11 && peselValid(s.substring(0, 11))) valid++;
            if (c.length <= ks.length && s.matches("\\d{11};[^;]+;.+")) full++;
            if (j == 7) sample = s.length() >= 11 && peselValid(s.substring(0, 11)) ? s.substring(0, 6) + "*****;" + s.substring(12) : "(nieczytelne)";
        }
        return new Object[]{ks.length, valid + "/" + (dump.size() - 1), full + "/" + (dump.size() - 1), sample, (System.nanoTime() - t0) / 1_000_000};
    }

    // ---------- F4: trust-all w kliencie API partnera ----------
    static String keytool(Path w, String ks, String cn) throws Exception {
        Process p = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "keytool").toString(), "-genkeypair", "-alias", "k", "-keyalg", "EC",
                "-groupname", "secp256r1", "-dname", "CN=" + cn, "-ext", "SAN=dns:localhost,ip:127.0.0.1", "-validity", "2", "-keystore", ks,
                "-storetype", "PKCS12", "-storepass", "Boss17-Pw", "-keypass", "Boss17-Pw").directory(w.toFile()).redirectErrorStream(true).start();
        p.getInputStream().readAllBytes(); return "exit=" + p.waitFor();
    }
    static SSLContext serverCtx(Path ks) throws Exception {
        KeyStore k = KeyStore.getInstance("PKCS12"); try (FileInputStream f = new FileInputStream(ks.toFile())) { k.load(f, "Boss17-Pw".toCharArray()); }
        KeyManagerFactory kmf = KeyManagerFactory.getInstance("PKIX"); kmf.init(k, "Boss17-Pw".toCharArray());
        SSLContext c = SSLContext.getInstance("TLSv1.3"); c.init(kmf.getKeyManagers(), null, null); return c;
    }
    static SSLContext clientTrusting(Path ks) throws Exception {
        KeyStore k = KeyStore.getInstance("PKCS12"); try (FileInputStream f = new FileInputStream(ks.toFile())) { k.load(f, "Boss17-Pw".toCharArray()); }
        KeyStore ts = KeyStore.getInstance("PKCS12"); ts.load(null, null); ts.setCertificateEntry("partner", k.getCertificate("k"));
        TrustManagerFactory tmf = TrustManagerFactory.getInstance("PKIX"); tmf.init(ts);
        SSLContext c = SSLContext.getInstance("TLSv1.3"); c.init(null, tmf.getTrustManagers(), null); return c;
    }
    static SSLContext trustAll() throws Exception {
        TrustManager[] tm = {new X509TrustManager() {
            public void checkClientTrusted(X509Certificate[] c, String a) { }
            public void checkServerTrusted(X509Certificate[] c, String a) { }
            public X509Certificate[] getAcceptedIssuers() { return new X509Certificate[0]; }
        }};
        SSLContext c = SSLContext.getInstance("TLSv1.3"); c.init(null, tm, null); return c;
    }
    /** Fałszywy serwer atakującego (np. po zatruciu DNS/ARP): przyjmuje połączenie, zapisuje nagłówki. */
    static String mitm(SSLContext attacker, SSLContext client) throws Exception {
        try (SSLServerSocket ss = (SSLServerSocket) attacker.getServerSocketFactory().createServerSocket(0, 5, InetAddress.getLoopbackAddress())) {
            String[] captured = {"(nic)"};
            Thread t = Thread.ofVirtual().start(() -> {
                try (SSLSocket s = (SSLSocket) ss.accept()) {
                    BufferedReader in = new BufferedReader(new InputStreamReader(s.getInputStream(), StandardCharsets.US_ASCII));
                    String line; while ((line = in.readLine()) != null && !line.isEmpty()) if (line.startsWith("Authorization")) captured[0] = line;
                    s.getOutputStream().write("HTTP/1.0 200 OK\r\nContent-Length: 2\r\n\r\nok".getBytes(StandardCharsets.US_ASCII));
                } catch (Exception e) { }
            });
            String result;
            try (SSLSocket c = (SSLSocket) client.getSocketFactory().createSocket(InetAddress.getLoopbackAddress(), ss.getLocalPort())) {
                c.startHandshake();
                c.getOutputStream().write("POST /api/v1/lab-results HTTP/1.0\r\nHost: api.lab-partner.example\r\nAuthorization: Bearer pk_live_7Hq2mZx9Lab17Boss\r\n\r\n".getBytes(StandardCharsets.US_ASCII));
                c.getOutputStream().flush(); c.getInputStream().read();
                result = "połączono";
            } catch (Exception e) {
                Throwable x = e; while (x.getCause() != null) x = x.getCause();
                result = "odrzucono: " + e.getClass().getSimpleName() + " (przyczyna: " + x.getClass().getSimpleName() + ": " + String.valueOf(x.getMessage()).split("\n")[0] + ")";
            }
            t.join(3000);
            return result + "|" + captured[0];
        }
    }
    static void f4(Path w) throws Exception {
        Files.deleteIfExists(w.resolve("partner.p12")); Files.deleteIfExists(w.resolve("attacker.p12"));
        keytool(w, "partner.p12", "api.lab-partner.example"); keytool(w, "attacker.p12", "api.lab-partner.example");
        SSLContext attacker = serverCtx(w.resolve("attacker.p12"));
        put("f4_vuln", mitm(attacker, trustAll()));
        put("f4_fixed", mitm(attacker, clientTrusting(w.resolve("partner.p12"))));
        put("f4_fixed_legit", mitm(serverCtx(w.resolve("partner.p12")), clientTrusting(w.resolve("partner.p12"))).split("\\|")[0]);
    }
}
