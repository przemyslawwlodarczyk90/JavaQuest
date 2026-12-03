import javax.crypto.KEM;
import javax.crypto.SecretKey;
import javax.net.ssl.KeyManagerFactory;
import javax.net.ssl.SSLContext;
import javax.net.ssl.SSLParameters;
import javax.net.ssl.SSLServerSocket;
import javax.net.ssl.SSLSocket;
import javax.net.ssl.TrustManagerFactory;
import java.io.ByteArrayOutputStream;
import java.io.FileInputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.KeyStore;
import java.security.Signature;
import java.security.spec.ECGenParameterSpec;
import java.security.spec.NamedParameterSpec;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Stream;

/**
 * Lab 17/11: gotowość postkwantowa w JDK 25 (bez bibliotek).
 *  bench <keystore.p12> <katalog-do-CBOM>: ML-KEM vs DHKEM(X25519), ML-DSA vs Ed25519/ECDSA, TLS 1.3 w procesie przez
 *        przekaźnik TCP z parsowaniem ClientHello/ServerHello (grupy, rozmiary, czas), skan CBOM kodu źródłowego.
 *  serve <port> <keystore.p12> [grupy]: serwer TLS do testu zgodności z OpenSSL 3.5 (s_client).
 */
public class PqcLab {
    static final char[] PW = "Lab17-Pqc".toCharArray();
    static void put(String k, Object v) { System.out.println(k + "\t" + String.valueOf(v).replace("\n", "\\n")); }

    public static void main(String[] a) throws Exception {
        if (a[0].equals("serve")) { serve(Integer.parseInt(a[1]), a[2], a.length > 3 ? a[3] : null); return; }
        if (a[0].equals("client")) { client(Integer.parseInt(a[1]), a[2]); return; }
        kem();
        sig();
        tls(a[1]);
        cbom(Path.of(a[2]));
    }

    // ---------- KEM ----------
    interface Op { void run() throws Exception; }
    static double bench(Op op) throws Exception {
        for (int i = 0; i < 1500; i++) op.run();
        int n = 0; long t0 = System.nanoTime(), end = t0 + 700_000_000L;
        while (System.nanoTime() < end) { op.run(); n++; }
        return n / ((System.nanoTime() - t0) / 1e9);
    }

    static void kem() throws Exception {
        List<String> rows = new ArrayList<>();
        for (String alg : new String[]{"X25519", "ML-KEM-512", "ML-KEM-768", "ML-KEM-1024"}) {
            KeyPairGenerator g = KeyPairGenerator.getInstance(alg.equals("X25519") ? "XDH" : alg);
            if (alg.equals("X25519")) g.initialize(NamedParameterSpec.X25519);
            KeyPair kp = g.generateKeyPair();
            KEM kem = KEM.getInstance(alg.equals("X25519") ? "DHKEM" : "ML-KEM");
            KEM.Encapsulated enc = kem.newEncapsulator(kp.getPublic()).encapsulate();
            SecretKey k2 = kem.newDecapsulator(kp.getPrivate()).decapsulate(enc.encapsulation());
            boolean same = java.util.Arrays.equals(enc.key().getEncoded(), k2.getEncoded());
            int pk = kp.getPublic().getEncoded().length;            // X.509 SubjectPublicKeyInfo
            double gen = bench(g::generateKeyPair);
            double en = bench(() -> kem.newEncapsulator(kp.getPublic()).encapsulate());
            KEM.Decapsulator dec = kem.newDecapsulator(kp.getPrivate());
            double de = bench(() -> dec.decapsulate(enc.encapsulation()));
            rows.add(alg + "|" + pk + "|" + enc.encapsulation().length + "|" + enc.key().getEncoded().length + "|" + same + "|"
                    + Math.round(gen) + "|" + Math.round(en) + "|" + Math.round(de));
        }
        put("kem", String.join(";", rows));
        // zmieniona enkapsulacja: ML-KEM ma niejawne odrzucenie — zwraca INNY (pseudolosowy) klucz zamiast błędu
        KeyPair kp = KeyPairGenerator.getInstance("ML-KEM-768").generateKeyPair();
        KEM kem = KEM.getInstance("ML-KEM");
        KEM.Encapsulated enc = kem.newEncapsulator(kp.getPublic()).encapsulate();
        byte[] bad = enc.encapsulation().clone(); bad[100] ^= 1;
        SecretKey kBad = kem.newDecapsulator(kp.getPrivate()).decapsulate(bad);
        put("kem_tampered_differs", !java.util.Arrays.equals(kBad.getEncoded(), enc.key().getEncoded()));
    }

    // ---------- podpisy ----------
    static void sig() throws Exception {
        byte[] msg = "Komunikat do podpisu — lab 17/11".getBytes(StandardCharsets.UTF_8);
        List<String> rows = new ArrayList<>();
        String[][] algs = {{"Ed25519", "Ed25519", "Ed25519"}, {"ECDSA P-256", "EC", "SHA256withECDSA"},
                {"ML-DSA-44", "ML-DSA-44", "ML-DSA"}, {"ML-DSA-65", "ML-DSA-65", "ML-DSA"}, {"ML-DSA-87", "ML-DSA-87", "ML-DSA"}};
        for (String[] al : algs) {
            KeyPairGenerator g = KeyPairGenerator.getInstance(al[1]);
            if (al[1].equals("EC")) g.initialize(new ECGenParameterSpec("secp256r1"));
            KeyPair kp = g.generateKeyPair();
            Signature s = Signature.getInstance(al[2]); s.initSign(kp.getPrivate()); s.update(msg); byte[] sg = s.sign();
            Signature v = Signature.getInstance(al[2]);
            double sps = bench(() -> { s.initSign(kp.getPrivate()); s.update(msg); s.sign(); });
            double vps = bench(() -> { v.initVerify(kp.getPublic()); v.update(msg); v.verify(sg); });
            rows.add(al[0] + "|" + kp.getPublic().getEncoded().length + "|" + sg.length + "|" + Math.round(sps) + "|" + Math.round(vps));
        }
        put("sig", String.join(";", rows));
    }

    // ---------- TLS ----------
    static SSLContext ctx(String ks) throws Exception {
        KeyStore k = KeyStore.getInstance("PKCS12");
        try (FileInputStream f = new FileInputStream(ks)) { k.load(f, PW); }
        KeyManagerFactory kmf = KeyManagerFactory.getInstance("PKIX"); kmf.init(k, PW);
        TrustManagerFactory tmf = TrustManagerFactory.getInstance("PKIX"); tmf.init(k);   // zaufanie tylko do własnego certyfikatu labu
        SSLContext c = SSLContext.getInstance("TLSv1.3"); c.init(kmf.getKeyManagers(), tmf.getTrustManagers(), null);
        return c;
    }

    static final Map<Integer, String> GROUPS = Map.ofEntries(
            Map.entry(0x001d, "x25519"),
            Map.entry(0x0017, "secp256r1"),
            Map.entry(0x0018, "secp384r1"),
            Map.entry(0x0019, "secp521r1"),
            Map.entry(0x001e, "x448"),
            Map.entry(0x11ec, "X25519MLKEM768"),
            Map.entry(0x0100, "ffdhe2048"),
            Map.entry(0x0101, "ffdhe3072"),
            Map.entry(0x0102, "ffdhe4096"),
            Map.entry(0x0103, "ffdhe6144"),
            Map.entry(0x0104, "ffdhe8192"),
            Map.entry(0x11eb, "SecP256r1MLKEM768"));
    static String gname(int g) { return GROUPS.getOrDefault(g, String.format("0x%04x", g)); }

    /** Zwraca [rozmiar rekordu, lista grup supported_groups, lista key_share (grupa:bajty)] dla ClientHello lub ServerHello. */
    static String[] parseHello(byte[] b, boolean client) {
        int recLen = ((b[3] & 0xff) << 8) | (b[4] & 0xff);
        int p = 5 + 4 + 2 + 32;
        p += 1 + (b[p] & 0xff);                                       // session id
        if (client) { int cs = ((b[p] & 0xff) << 8) | (b[p + 1] & 0xff); p += 2 + cs; p += 1 + (b[p] & 0xff); }
        else p += 3;
        int extEnd = p + 2 + (((b[p] & 0xff) << 8) | (b[p + 1] & 0xff)); p += 2;
        List<String> sup = new ArrayList<>(), shares = new ArrayList<>();
        while (p < extEnd) {
            int type = ((b[p] & 0xff) << 8) | (b[p + 1] & 0xff), len = ((b[p + 2] & 0xff) << 8) | (b[p + 3] & 0xff);
            int d = p + 4;
            if (type == 0x000a) for (int i = d + 2; i < d + len; i += 2) sup.add(gname(((b[i] & 0xff) << 8) | (b[i + 1] & 0xff)));
            if (type == 0x0033) {
                if (client) {
                    for (int i = d + 2; i < d + len; ) {
                        int g = ((b[i] & 0xff) << 8) | (b[i + 1] & 0xff), kl = ((b[i + 2] & 0xff) << 8) | (b[i + 3] & 0xff);
                        shares.add(gname(g) + ":" + kl); i += 4 + kl;
                    }
                } else {
                    int g = ((b[d] & 0xff) << 8) | (b[d + 1] & 0xff);
                    shares.add(gname(g) + ":" + (len > 2 ? (((b[d + 2] & 0xff) << 8) | (b[d + 3] & 0xff)) : 0));
                }
            }
            p = d + len;
        }
        return new String[]{String.valueOf(recLen + 5), String.join(",", sup), String.join(",", shares)};
    }

    static String run(SSLContext sctx, SSLContext cctx, String[] serverGroups, String[] clientGroups, int rounds) throws Exception {
        try (SSLServerSocket ss = (SSLServerSocket) sctx.getServerSocketFactory().createServerSocket(0, 50, InetAddress.getLoopbackAddress());
             ServerSocket relay = new ServerSocket(0, 50, InetAddress.getLoopbackAddress())) {
            if (serverGroups != null) { SSLParameters sp = ss.getSSLParameters(); sp.setNamedGroups(serverGroups); ss.setSSLParameters(sp); }
            Thread srv = Thread.ofVirtual().start(() -> {
                for (int i = 0; i < rounds; i++) try (SSLSocket s = (SSLSocket) ss.accept()) {
                    s.startHandshake(); s.getOutputStream().write('k'); s.getOutputStream().flush(); s.getInputStream().read();
                } catch (Exception e) { }
            });
            ByteArrayOutputStream c2s = new ByteArrayOutputStream(), s2c = new ByteArrayOutputStream();
            Thread rl = Thread.ofVirtual().start(() -> {
                for (int i = 0; i < rounds; i++) try (Socket in = relay.accept(); Socket out = new Socket(InetAddress.getLoopbackAddress(), ss.getLocalPort())) {
                    boolean first = i == 0;
                    Thread t1 = Thread.ofVirtual().start(() -> pipe(in, out, first ? c2s : null));
                    Thread t2 = Thread.ofVirtual().start(() -> pipe(out, in, first ? s2c : null));
                    t1.join(); t2.join();
                } catch (Exception e) { }
            });
            long total = 0; String hs = "";
            for (int i = 0; i < rounds; i++) {
                long t0 = System.nanoTime();
                try (SSLSocket c = (SSLSocket) cctx.getSocketFactory().createSocket(InetAddress.getLoopbackAddress(), relay.getLocalPort())) {
                    if (clientGroups != null) { SSLParameters cp = c.getSSLParameters(); cp.setNamedGroups(clientGroups); c.setSSLParameters(cp); }
                    c.startHandshake();
                    c.getInputStream().read(); c.getOutputStream().write('x'); c.getOutputStream().flush();
                    hs = c.getSession().getProtocol() + " " + c.getSession().getCipherSuite();
                    c.getSession().invalidate();
                }
                if (i >= 10) total += System.nanoTime() - t0;           // pierwsze 10 jako rozgrzewka
            }
            srv.join(5000); rl.join(5000);
            String[] ch = parseHello(c2s.toByteArray(), true), sh = parseHello(s2c.toByteArray(), false);
            boolean hrr = isHrr(s2c.toByteArray());
            return ch[0] + "|" + ch[1] + "|" + ch[2] + "|" + sh[0] + "|" + sh[2] + "|" + hrr + "|" + String.format(java.util.Locale.ROOT, "%.2f", total / 1e6 / (rounds - 10)) + "|" + hs
                    + "|" + c2s.size() + "|" + s2c.size();
        }
    }
    static final byte[] HRR = java.util.HexFormat.of().parseHex("cf21ad74e59a6111be1d8c021e65b891c2a211167abb8c5e079e09e2c8a8339c");
    static boolean isHrr(byte[] b) { return java.util.Arrays.equals(java.util.Arrays.copyOfRange(b, 11, 43), HRR); }
    static void pipe(Socket a, Socket b, ByteArrayOutputStream cap) {
        try { InputStream in = a.getInputStream(); OutputStream out = b.getOutputStream(); byte[] buf = new byte[8192]; int n;
            while ((n = in.read(buf)) > 0) { if (cap != null) synchronized (cap) { cap.write(buf, 0, n); } out.write(buf, 0, n); out.flush(); }
            b.shutdownOutput();
        } catch (Exception e) { }
    }

    static void tls(String ks) throws Exception {
        SSLContext c = ctx(ks);
        put("tls_default", run(c, c, null, null, 210));
        put("tls_x25519", run(c, c, null, new String[]{"x25519"}, 210));
        put("tls_server_classic", run(c, c, new String[]{"secp256r1"}, null, 60));
        put("tls_default_groups", String.join(",", c.getDefaultSSLParameters().getNamedGroups()));
    }

    static void serve(int port, String ks, String groups) throws Exception {
        SSLContext c = ctx(ks);
        try (SSLServerSocket ss = (SSLServerSocket) c.getServerSocketFactory().createServerSocket(port)) {
            if (groups != null) { SSLParameters sp = ss.getSSLParameters(); sp.setNamedGroups(groups.split(",")); ss.setSSLParameters(sp); }
            System.out.println("READY"); System.out.flush();
            while (true) try (SSLSocket s = (SSLSocket) ss.accept()) {
                s.setSoTimeout(5000); s.startHandshake();
                s.getOutputStream().write(("HTTP/1.0 200 OK\r\nContent-Length: 3\r\n\r\nok\n").getBytes(StandardCharsets.US_ASCII)); s.getOutputStream().flush();
            } catch (Exception e) { }
        }
    }

    /** Klient TLS (grupy domyślne JDK) do serwera OpenSSL na localhost:port przez przekaźnik; ufa tylko podanemu certyfikatowi PEM. */
    static void client(int port, String pem) throws Exception {
        KeyStore ts = KeyStore.getInstance("PKCS12"); ts.load(null, null);
        try (FileInputStream f = new FileInputStream(pem)) { ts.setCertificateEntry("ossl", java.security.cert.CertificateFactory.getInstance("X.509").generateCertificate(f)); }
        TrustManagerFactory tmf = TrustManagerFactory.getInstance("PKIX"); tmf.init(ts);
        SSLContext c = SSLContext.getInstance("TLSv1.3"); c.init(null, tmf.getTrustManagers(), null);
        try (ServerSocket relay = new ServerSocket(0, 5, InetAddress.getLoopbackAddress())) {
            ByteArrayOutputStream c2s = new ByteArrayOutputStream(), s2c = new ByteArrayOutputStream();
            Thread rl = Thread.ofVirtual().start(() -> {
                try (Socket in = relay.accept(); Socket out = new Socket("127.0.0.1", port)) {
                    Thread t1 = Thread.ofVirtual().start(() -> pipe(in, out, c2s));
                    Thread t2 = Thread.ofVirtual().start(() -> pipe(out, in, s2c));
                    t1.join(); t2.join();
                } catch (Exception e) { }
            });
            String line, proto;
            try (SSLSocket s = (SSLSocket) c.getSocketFactory().createSocket(InetAddress.getLoopbackAddress(), relay.getLocalPort())) {
                SSLParameters sp = s.getSSLParameters(); sp.setServerNames(List.of(new javax.net.ssl.SNIHostName("localhost"))); s.setSSLParameters(sp);
                s.startHandshake();
                proto = s.getSession().getProtocol() + " " + s.getSession().getCipherSuite();
                s.getOutputStream().write("GET / HTTP/1.0\r\n\r\n".getBytes(StandardCharsets.US_ASCII)); s.getOutputStream().flush();
                line = new String(s.getInputStream().readNBytes(15), StandardCharsets.US_ASCII);
            }
            rl.join(5000);
            String[] sh = parseHello(s2c.toByteArray(), false);
            put("result", proto + "|" + sh[2] + "|" + isHrr(s2c.toByteArray()) + "|" + line.trim());
        }
    }

    // ---------- CBOM ----------
    static final Pattern P = Pattern.compile("(Cipher|Signature|KeyPairGenerator|KeyAgreement|KEM|MessageDigest|Mac|KeyGenerator|SSLContext)\\.getInstance\\(\"([^\"]+)\"");
    static String classify(String api, String alg) {
        String u = alg.toUpperCase();
        if (u.startsWith("ML-KEM") || u.startsWith("ML-DSA") || u.startsWith("SLH-DSA")) return "odporny (PQC)";
        if (api.equals("SSLContext")) return "zależny od konfiguracji TLS";
        if (u.matches("^(RSA|EC|XDH|X25519|X448|ED25519|ED448|EDDSA|DH|DHKEM|DSA|ECDH|RSASSA-PSS).*") || u.contains("WITHRSA") || u.contains("WITHECDSA"))
            return "podatny na komputer kwantowy (Shor)";
        if (u.matches("^(MD5|SHA-?1|DES|DESEDE|RC4).*") || u.contains("/ECB") || (api.equals("Cipher") && u.equals("AES")) || u.contains("SHA1"))
            return "słaby już dziś";
        if (u.startsWith("AES") || u.startsWith("CHACHA") || u.startsWith("HMAC") || u.startsWith("SHA") || u.startsWith("PBKDF2"))
            return "symetryczny/skrót — wystarczy odpowiednia długość (Grover)";
        return "do oceny";
    }
    static void cbom(Path dir) throws Exception {
        Map<String, Integer> byAlg = new TreeMap<>(), byClass = new TreeMap<>();
        int files = 0;
        List<Path> list;
        try (Stream<Path> s = Files.walk(dir)) { list = s.filter(f -> f.toString().endsWith(".java") && !f.toString().contains("libs")).toList(); }
        for (Path f : list) {
            files++;
            Matcher m = P.matcher(Files.readString(f));
            while (m.find()) {
                String key = m.group(1) + ":" + m.group(2);
                byAlg.merge(key, 1, Integer::sum);
                byClass.merge(classify(m.group(1), m.group(2)), 1, Integer::sum);
            }
        }
        put("cbom_files", files);
        put("cbom_uses", byAlg.values().stream().mapToInt(Integer::intValue).sum());
        put("cbom_algs", byAlg.size());
        StringBuilder sb = new StringBuilder();
        byClass.forEach((k, v) -> sb.append(k).append("|").append(v).append(";"));
        put("cbom_classes", sb);
        StringBuilder top = new StringBuilder();
        byAlg.entrySet().stream().sorted((x, y) -> y.getValue() - x.getValue()).limit(14)
                .forEach(e -> top.append(e.getKey()).append("|").append(e.getValue()).append("|").append(classify(e.getKey().split(":")[0], e.getKey().split(":", 2)[1])).append(";"));
        put("cbom_top", top);
    }
}
