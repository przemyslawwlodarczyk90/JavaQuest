import java.io.ByteArrayOutputStream;
import java.math.BigInteger;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.AlgorithmParameters;
import java.security.KeyFactory;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.MessageDigest;
import java.security.PrivateKey;
import java.security.PublicKey;
import java.security.Signature;
import java.security.interfaces.ECPrivateKey;
import java.security.interfaces.ECPublicKey;
import java.security.spec.ECGenParameterSpec;
import java.security.spec.ECParameterSpec;
import java.security.spec.ECPrivateKeySpec;
import java.security.spec.MGF1ParameterSpec;
import java.security.spec.PSSParameterSpec;
import java.util.ArrayList;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.zip.ZipEntry;
import java.util.zip.ZipFile;
import java.util.zip.ZipOutputStream;

/**
 * Laboratorium lekcji 17/09: podpisy cyfrowe, integralność i podpisywanie kodu (JDK 25, bez bibliotek).
 * 1) Ed25519, ECDSA P-256, RSA-PSS 3072, ML-DSA-65: rozmiary kluczy i podpisów, operacje/s, zmiana 1 bitu.
 * 2) ECDSA z powtórzonym nonce k: odtworzenie klucza prywatnego z dwóch podpisów i podpis „w imieniu” ofiary.
 * 3) Plastyczność ECDSA: (r, n−s) też przechodzi weryfikację.
 * 4) Suma kontrolna bez podpisu vs podpis.
 * 5) jarsigner: podpis JAR, weryfikacja, podmiana wpisu, dodanie niepodpisanego wpisu.
 * Uruchom: java -Dstdout.encoding=UTF-8 SigLab.java <katalog roboczy>
 */
public class SigLab {
    static final Map<String, String> OUT = new LinkedHashMap<>();
    static void put(String k, Object v) { OUT.put(k, String.valueOf(v)); }

    public static void main(String[] a) throws Exception {
        Path work = Path.of(a.length > 0 ? a[0] : "sigwork");
        Files.createDirectories(work);
        algorithms();
        nonceReuse();
        checksum();
        jar(work);
        OUT.forEach((k, v) -> System.out.println(k + "\t" + v.replace("\n", "\\n")));
    }

    // ---------- 1. algorytmy ----------
    static void algorithms() throws Exception {
        byte[] msg = "przelew;PL61109010140000071219812874;1500.00 PLN;2026-12-03".getBytes(StandardCharsets.UTF_8);
        String[][] algs = {
                {"Ed25519", "Ed25519", null},
                {"ECDSA P-256", "EC", "SHA256withECDSA"},
                {"RSA-PSS 3072", "RSASSA-PSS", "RSASSA-PSS"},
                {"ML-DSA-65", "ML-DSA-65", "ML-DSA"}};
        List<String> rows = new ArrayList<>();
        for (String[] al : algs) {
            KeyPairGenerator g = KeyPairGenerator.getInstance(al[1]);
            if (al[1].equals("EC")) g.initialize(new ECGenParameterSpec("secp256r1"));
            if (al[1].equals("RSASSA-PSS")) g.initialize(3072);
            KeyPair kp = g.generateKeyPair();
            String sn = al[2] == null ? al[0] : al[2];
            Signature s = Signature.getInstance(sn);
            if (sn.equals("RSASSA-PSS")) s.setParameter(new PSSParameterSpec("SHA-256", "MGF1", MGF1ParameterSpec.SHA256, 32, 1));
            s.initSign(kp.getPrivate()); s.update(msg); byte[] sig = s.sign();
            Signature v = Signature.getInstance(sn);
            if (sn.equals("RSASSA-PSS")) v.setParameter(new PSSParameterSpec("SHA-256", "MGF1", MGF1ParameterSpec.SHA256, 32, 1));
            v.initVerify(kp.getPublic()); v.update(msg); boolean ok = v.verify(sig);
            byte[] bad = msg.clone(); bad[new String(msg, StandardCharsets.UTF_8).indexOf("1500")] ^= 0x01;   // 1500.00 → 0500.00 (zmiana 1 bitu)
            v.initVerify(kp.getPublic()); v.update(bad); boolean okBad = v.verify(sig);
            // drugi podpis tej samej wiadomości: deterministyczny?
            s.initSign(kp.getPrivate()); s.update(msg); byte[] sig2 = s.sign();
            double signS = bench(() -> { s.initSign(kp.getPrivate()); s.update(msg); s.sign(); });
            double verS = bench(() -> { v.initVerify(kp.getPublic()); v.update(msg); v.verify(sig); });
            rows.add(al[0] + "|" + kp.getPublic().getEncoded().length + "|" + sig.length + "|" + ok + "|" + okBad + "|"
                    + java.util.Arrays.equals(sig, sig2) + "|" + Math.round(signS) + "|" + Math.round(verS));
            if (al[0].equals("Ed25519")) put("tampered_msg", new String(bad, StandardCharsets.UTF_8));
        }
        put("algs", String.join(";", rows));
    }

    interface Op { void run() throws Exception; }
    static double bench(Op op) throws Exception {
        for (int i = 0; i < 2000; i++) op.run();
        int n = 0; long t0 = System.nanoTime(), end = t0 + 1_000_000_000L;
        while (System.nanoTime() < end) { op.run(); n++; }
        return n / ((System.nanoTime() - t0) / 1e9);
    }

    // ---------- 2. ECDSA z powtórzonym nonce ----------
    static final BigInteger P = new BigInteger("ffffffff00000001000000000000000000000000ffffffffffffffffffffffff", 16);
    static final BigInteger A = P.subtract(BigInteger.valueOf(3));
    static final BigInteger N = new BigInteger("ffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551", 16);
    static final BigInteger[] G = {new BigInteger("6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296", 16),
            new BigInteger("4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5", 16)};

    static BigInteger[] add(BigInteger[] p, BigInteger[] q) {
        if (p == null) return q; if (q == null) return p;
        BigInteger l;
        if (p[0].equals(q[0])) {
            if (!p[1].equals(q[1]) || p[1].signum() == 0) return null;
            l = p[0].pow(2).multiply(BigInteger.valueOf(3)).add(A).multiply(p[1].shiftLeft(1).modInverse(P)).mod(P);
        } else l = q[1].subtract(p[1]).multiply(q[0].subtract(p[0]).modInverse(P)).mod(P);
        BigInteger x = l.pow(2).subtract(p[0]).subtract(q[0]).mod(P);
        return new BigInteger[]{x, l.multiply(p[0].subtract(x)).subtract(p[1]).mod(P)};
    }
    static BigInteger[] mul(BigInteger k, BigInteger[] p) {
        BigInteger[] r = null;
        for (int i = k.bitLength() - 1; i >= 0; i--) { r = add(r, r); if (k.testBit(i)) r = add(r, p); }
        return r;
    }
    static BigInteger z(byte[] m) throws Exception { return new BigInteger(1, MessageDigest.getInstance("SHA-256").digest(m)); }
    static byte[] p1363(BigInteger r, BigInteger s) {
        byte[] o = new byte[64]; byte[] rb = r.toByteArray(), sb = s.toByteArray();
        System.arraycopy(rb, Math.max(0, rb.length - 32), o, 32 - Math.min(32, rb.length), Math.min(32, rb.length));
        System.arraycopy(sb, Math.max(0, sb.length - 32), o, 64 - Math.min(32, sb.length), Math.min(32, sb.length));
        return o;
    }
    /** „Błędny” podpisujący: własna implementacja ECDSA ze stałym k (jak w głośnych wpadkach PS3 i portfeli Androida). */
    static BigInteger[] badSign(BigInteger d, BigInteger k, byte[] m) throws Exception {
        BigInteger r = mul(k, G)[0].mod(N);
        BigInteger s = k.modInverse(N).multiply(z(m).add(r.multiply(d))).mod(N);
        return new BigInteger[]{r, s};
    }

    static void nonceReuse() throws Exception {
        KeyPairGenerator g = KeyPairGenerator.getInstance("EC"); g.initialize(new ECGenParameterSpec("secp256r1"));
        KeyPair kp = g.generateKeyPair();
        BigInteger d = ((ECPrivateKey) kp.getPrivate()).getS();
        ECPublicKey pub = (ECPublicKey) kp.getPublic();
        boolean pubMatches = mul(d, G)[0].equals(pub.getW().getAffineX());
        BigInteger k = new BigInteger(1, MessageDigest.getInstance("SHA-256").digest("stały-nonce-firmware-1.0".getBytes(StandardCharsets.UTF_8))).mod(N);
        byte[] m1 = "firmware v1.4.0".getBytes(StandardCharsets.UTF_8), m2 = "firmware v1.4.1".getBytes(StandardCharsets.UTF_8);
        BigInteger[] s1 = badSign(d, k, m1), s2 = badSign(d, k, m2);
        Signature v = Signature.getInstance("SHA256withECDSAinP1363Format");
        v.initVerify(pub); v.update(m1); boolean v1 = v.verify(p1363(s1[0], s1[1]));
        v.initVerify(pub); v.update(m2); boolean v2 = v.verify(p1363(s2[0], s2[1]));
        put("ecdsa_manual_valid", v1 && v2 && pubMatches);
        put("same_r", s1[0].equals(s2[0]));
        put("r_prefix", s1[0].toString(16).substring(0, 16));
        // atak: k = (z1 − z2)/(s1 − s2), d = (s1·k − z1)/r
        BigInteger kRec = z(m1).subtract(z(m2)).multiply(s1[1].subtract(s2[1]).modInverse(N)).mod(N);
        BigInteger dRec = s1[1].multiply(kRec).subtract(z(m1)).multiply(s1[0].modInverse(N)).mod(N);
        put("k_recovered", kRec.equals(k));
        put("d_recovered", dRec.equals(d));
        put("d_prefix", d.toString(16).substring(0, 12));
        ECParameterSpec spec = AlgorithmParameters.getInstance("EC") instanceof AlgorithmParameters ap ? params(ap) : null;
        PrivateKey forged = KeyFactory.getInstance("EC").generatePrivate(new ECPrivateKeySpec(dRec, spec));
        byte[] evil = "firmware v6.6.6 (złośliwy)".getBytes(StandardCharsets.UTF_8);
        Signature s = Signature.getInstance("SHA256withECDSA"); s.initSign(forged); s.update(evil); byte[] fs = s.sign();
        Signature v3 = Signature.getInstance("SHA256withECDSA"); v3.initVerify(pub); v3.update(evil);
        put("forged_verifies", v3.verify(fs));
        // plastyczność: (r, n − s)
        BigInteger[] good = badSign(d, new BigInteger(255, new java.security.SecureRandom()), m1);
        v.initVerify(pub); v.update(m1); boolean orig = v.verify(p1363(good[0], good[1]));
        v.initVerify(pub); v.update(m1); boolean mall = v.verify(p1363(good[0], N.subtract(good[1])));
        put("malleable", orig && mall);
        // deterministyczny nonce RFC 6979 / Ed25519 — w JDK ECDSA używa losowego k z SecureRandom
    }
    static ECParameterSpec params(AlgorithmParameters ap) throws Exception {
        ap.init(new ECGenParameterSpec("secp256r1")); return ap.getParameterSpec(ECParameterSpec.class);
    }

    // ---------- 3. suma kontrolna vs podpis ----------
    static void checksum() throws Exception {
        byte[] good = "release-2.3.0.zip: oryginalna zawartość".getBytes(StandardCharsets.UTF_8);
        byte[] evil = "release-2.3.0.zip: wersja z tylną furtką".getBytes(StandardCharsets.UTF_8);
        HexFormat h = HexFormat.of();
        String sumGood = h.formatHex(MessageDigest.getInstance("SHA-256").digest(good));
        String sumEvil = h.formatHex(MessageDigest.getInstance("SHA-256").digest(evil));
        // atakujący podmienia plik i SHA256SUMS na serwerze
        boolean checksumPasses = sumEvil.equals(h.formatHex(MessageDigest.getInstance("SHA-256").digest(evil)));
        KeyPair kp = KeyPairGenerator.getInstance("Ed25519").generateKeyPair();
        Signature s = Signature.getInstance("Ed25519"); s.initSign(kp.getPrivate()); s.update(sumGood.getBytes(StandardCharsets.UTF_8)); byte[] sig = s.sign();
        Signature v = Signature.getInstance("Ed25519"); v.initVerify(kp.getPublic()); v.update(sumEvil.getBytes(StandardCharsets.UTF_8));
        put("checksum_swap_passes", checksumPasses);
        put("signed_sums_swap_passes", v.verify(sig));
        put("sum_good", sumGood.substring(0, 16)); put("sum_evil", sumEvil.substring(0, 16));
    }

    // ---------- 4. jarsigner ----------
    static String run(Path dir, String... cmd) throws Exception {
        List<String> c = new ArrayList<>(List.of(cmd));
        c.set(0, Path.of(System.getProperty("java.home"), "bin", cmd[0]).toString());
        Process p = new ProcessBuilder(c).directory(dir.toFile()).redirectErrorStream(true).start();
        String o = new String(p.getInputStream().readAllBytes(), StandardCharsets.UTF_8).trim();
        return "exit=" + p.waitFor() + "\n" + o;
    }
    static void jar(Path w) throws Exception {
        Files.deleteIfExists(w.resolve("app.jar")); Files.deleteIfExists(w.resolve("ks.p12"));
        Files.deleteIfExists(w.resolve("tampered.jar")); Files.deleteIfExists(w.resolve("added.jar"));
        Path src = w.resolve("src"); Files.createDirectories(src.resolve("lab"));
        Files.writeString(src.resolve("lab/config.properties"), "update.url=https://updates.firma.pl\n");
        Files.writeString(src.resolve("lab/Main.txt"), "kod aplikacji v1\n");
        put("jar_create", run(w, "jar", "--create", "--file", "app.jar", "-C", "src", "lab").split("\n")[0]);
        put("keytool", run(w, "keytool", "-genkeypair", "-alias", "release", "-keyalg", "EC", "-groupname", "secp256r1", "-sigalg", "SHA256withECDSA",
                "-dname", "CN=Lab17 Release Signing,O=Lab17", "-validity", "365", "-keystore", "ks.p12", "-storetype", "PKCS12",
                "-storepass", "Lab17-Store", "-keypass", "Lab17-Store").split("\n")[0]);
        put("jarsigner_sign", clean(run(w, "jarsigner", "-keystore", "ks.p12", "-storepass", "Lab17-Store", "app.jar", "release")));
        put("jarsigner_verify", clean(run(w, "jarsigner", "-verify", "-strict", "app.jar")));
        List<String> entries = new ArrayList<>();
        try (ZipFile z = new ZipFile(w.resolve("app.jar").toFile())) { z.stream().forEach(e -> entries.add(e.getName())); }
        put("jarsigner_verify_trusted", clean(run(w, "jarsigner", "-verify", "-strict", "-keystore", "ks.p12", "-storepass", "Lab17-Store", "app.jar")));
        put("jar_entries", String.join(", ", entries));
        // podmiana zawartości podpisanego wpisu
        rewrite(w.resolve("app.jar"), w.resolve("tampered.jar"), "lab/config.properties", "update.url=https://updates.firma-pl.example\n".getBytes(StandardCharsets.UTF_8), null);
        put("verify_tampered", clean(run(w, "jarsigner", "-verify", "-strict", "tampered.jar")));
        // dopisanie nowego, niepodpisanego wpisu
        rewrite(w.resolve("app.jar"), w.resolve("added.jar"), null, null, "lab/Extra.txt");
        put("verify_added", clean(run(w, "jarsigner", "-verify", "-strict", "added.jar")));
        put("verify_added_trusted", clean(run(w, "jarsigner", "-verify", "-strict", "-keystore", "ks.p12", "-storepass", "Lab17-Store", "added.jar")));
        put("verify_added_lenient", clean(run(w, "jarsigner", "-verify", "added.jar")));
    }
    static String clean(String s) {
        List<String> keep = new ArrayList<>();
        for (String l : s.split("\n")) { l = l.strip(); if (!l.isEmpty() && !l.startsWith("Re-run") && !l.startsWith("The signer")) keep.add(l); }
        return String.join("\n", keep.subList(0, Math.min(6, keep.size())));
    }
    static void rewrite(Path in, Path out, String replace, byte[] data, String addName) throws Exception {
        try (ZipFile z = new ZipFile(in.toFile()); ZipOutputStream zo = new ZipOutputStream(Files.newOutputStream(out))) {
            for (var it = z.entries().asIterator(); it.hasNext(); ) {
                ZipEntry e = it.next();
                zo.putNextEntry(new ZipEntry(e.getName()));
                zo.write(e.getName().equals(replace) ? data : z.getInputStream(e).readAllBytes());
                zo.closeEntry();
            }
            if (addName != null) { zo.putNextEntry(new ZipEntry(addName)); zo.write("dodane po podpisie\n".getBytes(StandardCharsets.UTF_8)); zo.closeEntry(); }
        }
    }
}
