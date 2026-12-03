import javax.crypto.AEADBadTagException;
import javax.crypto.Cipher;
import javax.crypto.KDF;
import javax.crypto.KeyAgreement;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.HKDFParameterSpec;
import javax.crypto.spec.OAEPParameterSpec;
import javax.crypto.spec.PSource;
import javax.net.ssl.KeyManagerFactory;
import javax.net.ssl.SSLContext;
import javax.net.ssl.SSLServerSocket;
import javax.net.ssl.SSLSocket;
import javax.net.ssl.TrustManagerFactory;
import java.io.DataInputStream;
import java.io.DataOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.KeyFactory;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.KeyStore;
import java.security.MessageDigest;
import java.security.PrivateKey;
import java.security.PublicKey;
import java.security.SecureRandom;
import java.security.Signature;
import java.security.spec.ECGenParameterSpec;
import java.security.spec.MGF1ParameterSpec;
import java.security.spec.NamedParameterSpec;
import java.security.spec.X509EncodedKeySpec;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

/**
 * Build Lab 17/02: X25519 (efemeryczne) + Ed25519 (tożsamość) + HKDF (JEP 510) + AES-GCM między dwiema „usługami” po TCP;
 * MITM bez uwierzytelnienia vs z podpisami, forward secrecy, RSA-OAEP vs PKCS#1 v1.5, rozmiary i wydajność, TLS 1.3.
 * Uruchom: java KexLab.java [--json]
 */
public class KexLab {
    static final HexFormat HEX = HexFormat.of();
    static final SecureRandom RNG = new SecureRandom();
    static final Map<String, String> OUT = new LinkedHashMap<>();

    static String q(String s) { return "\"" + s.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n") + "\""; }
    static void put(String k, Object v) { OUT.put(k, v instanceof String s ? q(s) : String.valueOf(v)); }

    record Session(SecretKey key, byte[] transcriptHash) {}

    static KeyPair gen(String alg) throws Exception { return KeyPairGenerator.getInstance(alg).generateKeyPair(); }

    static void send(DataOutputStream o, byte[] b) throws Exception { o.writeInt(b.length); o.write(b); o.flush(); }
    static byte[] recv(DataInputStream i) throws Exception { byte[] b = new byte[i.readInt()]; i.readFully(b); return b; }

    static SecretKey derive(byte[] shared, byte[] transcript, String label) throws Exception {
        KDF hkdf = KDF.getInstance("HKDF-SHA256");
        return hkdf.deriveKey("AES", HKDFParameterSpec.ofExtract().addIKM(shared).addSalt(transcript).thenExpand(label.getBytes(StandardCharsets.UTF_8), 32));
    }

    /** Uścisk dłoni: wysyłam (eph_pub, podpis Ed25519 nad eph_pub), odbieram to samo; weryfikuję podpis kluczem tożsamości peera. */
    static Session handshake(DataInputStream in, DataOutputStream out, KeyPair identity, PublicKey peerIdentity, boolean verify, boolean initiator) throws Exception {
        KeyPair eph = gen("X25519");
        byte[] myPub = eph.getPublic().getEncoded();
        Signature s = Signature.getInstance("Ed25519"); s.initSign(identity.getPrivate()); s.update(myPub);
        send(out, myPub); send(out, s.sign());
        byte[] peerPub = recv(in), peerSig = recv(in);
        if (verify) {
            Signature v = Signature.getInstance("Ed25519"); v.initVerify(peerIdentity); v.update(peerPub);
            if (!v.verify(peerSig)) throw new SecurityException("podpis klucza efemerycznego peera niepoprawny — możliwy MITM");
        }
        KeyAgreement ka = KeyAgreement.getInstance("X25519"); ka.init(eph.getPrivate());
        ka.doPhase(KeyFactory.getInstance("X25519").generatePublic(new X509EncodedKeySpec(peerPub)), true);
        byte[] shared = ka.generateSecret();
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        if (initiator) { md.update(myPub); md.update(peerPub); } else { md.update(peerPub); md.update(myPub); }
        byte[] th = md.digest();
        return new Session(derive(shared, th, "lab17 sesja v1"), th);
    }

    static byte[] seal(SecretKey k, long seq, String msg) throws Exception {
        byte[] nonce = ByteBuffer.allocate(12).putInt(0).putLong(seq).array();   // licznik w ramach sesji — unikalny dla klucza sesji
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding"); c.init(Cipher.ENCRYPT_MODE, k, new GCMParameterSpec(128, nonce));
        c.updateAAD(ByteBuffer.allocate(8).putLong(seq).array());
        return c.doFinal(msg.getBytes(StandardCharsets.UTF_8));
    }
    static String open(SecretKey k, long seq, byte[] ct) throws Exception {
        byte[] nonce = ByteBuffer.allocate(12).putInt(0).putLong(seq).array();
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding"); c.init(Cipher.DECRYPT_MODE, k, new GCMParameterSpec(128, nonce));
        c.updateAAD(ByteBuffer.allocate(8).putLong(seq).array());
        return new String(c.doFinal(ct), StandardCharsets.UTF_8);
    }

    public static void main(String[] args) throws Exception {
        // ---------- 1. dwie usługi po TCP: uwierzytelniony ECDHE (X25519 + podpisy Ed25519), HKDF, AES-GCM
        KeyPair idA = gen("Ed25519"), idB = gen("Ed25519");
        try (ServerSocket ss = new ServerSocket(0, 1, InetAddress.getLoopbackAddress())) {
            int port = ss.getLocalPort();
            CompletableFuture<String> server = CompletableFuture.supplyAsync(() -> {
                try (Socket s = ss.accept()) {
                    DataInputStream in = new DataInputStream(s.getInputStream()); DataOutputStream out = new DataOutputStream(s.getOutputStream());
                    Session ses = handshake(in, out, idB, idA.getPublic(), true, false);
                    String req = open(ses.key(), 0, recv(in));
                    send(out, seal(ses.key(), 1, "OK: przyjęto „" + req + "”"));
                    return HEX.formatHex(ses.transcriptHash()).substring(0, 16);
                } catch (Exception e) { return "BŁĄD " + e; }
            });
            try (Socket s = new Socket(InetAddress.getLoopbackAddress(), port)) {
                DataInputStream in = new DataInputStream(s.getInputStream()); DataOutputStream out = new DataOutputStream(s.getOutputStream());
                long t = System.nanoTime();
                Session ses = handshake(in, out, idA, idB.getPublic(), true, true);
                put("hs_ms", Math.round((System.nanoTime() - t) / 1e5) / 10.0);
                byte[] ct = seal(ses.key(), 0, "przelew 100 PLN");
                put("msg_ct_len", ct.length);
                send(out, ct);
                put("reply", open(ses.key(), 1, recv(in)));
                put("transcript_client", HEX.formatHex(ses.transcriptHash()).substring(0, 16));
            }
            put("transcript_server", server.join());
        }
        // ---------- 3. MITM: Mallory podstawia własne klucze efemeryczne (bez weryfikacji podpisów i z weryfikacją)
        for (boolean verify : new boolean[]{false, true}) {
            KeyPair idM = gen("Ed25519");
            String label = verify ? "mitm_verify" : "mitm_noverify";
            try (ServerSocket bob = new ServerSocket(0, 1, InetAddress.getLoopbackAddress()); ServerSocket mal = new ServerSocket(0, 1, InetAddress.getLoopbackAddress())) {
                CompletableFuture<String> bobF = CompletableFuture.supplyAsync(() -> {
                    try (Socket s = bob.accept()) {
                        DataInputStream in = new DataInputStream(s.getInputStream()); DataOutputStream out = new DataOutputStream(s.getOutputStream());
                        Session ses = handshake(in, out, idB, idA.getPublic(), verify, false);
                        return "Bob odebrał: " + open(ses.key(), 0, recv(in));
                    } catch (Exception e) { return "Bob: " + e.getClass().getSimpleName() + ": " + e.getMessage(); }
                });
                CompletableFuture<String> malF = CompletableFuture.supplyAsync(() -> {
                    try (Socket a = mal.accept(); Socket b = new Socket(InetAddress.getLoopbackAddress(), bob.getLocalPort())) {
                        DataInputStream ai = new DataInputStream(a.getInputStream()); DataOutputStream ao = new DataOutputStream(a.getOutputStream());
                        DataInputStream bi = new DataInputStream(b.getInputStream()); DataOutputStream bo = new DataOutputStream(b.getOutputStream());
                        CompletableFuture<Session> toBob = CompletableFuture.supplyAsync(() -> { try { return handshake(bi, bo, idM, null, false, true); } catch (Exception e) { throw new RuntimeException(e); } });
                        Session withAlice = handshake(ai, ao, idM, null, false, false);
                        Session withBob = toBob.join();
                        String stolen = open(withAlice.key(), 0, recv(ai));
                        send(bo, seal(withBob.key(), 0, stolen.replace("100", "9100")));
                        return "Mallory przeczytał: " + stolen;
                    } catch (Exception e) { return "Mallory: " + e.getClass().getSimpleName(); }
                });
                String alice;
                try (Socket s = new Socket(InetAddress.getLoopbackAddress(), mal.getLocalPort())) {
                    DataInputStream in = new DataInputStream(s.getInputStream()); DataOutputStream out = new DataOutputStream(s.getOutputStream());
                    Session ses = handshake(in, out, idA, idB.getPublic(), verify, true);
                    send(out, seal(ses.key(), 0, "przelew 100 PLN"));
                    alice = "Alice wysłała";
                } catch (Exception e) { alice = "Alice: " + e.getClass().getSimpleName() + ": " + e.getMessage(); }
                put(label, alice + " | " + malF.get() + " | " + bobF.get());
            }
        }
        // ---------- 4. forward secrecy: nagrany ruch + później wykradziony klucz tożsamości
        KeyPair ephA = gen("X25519"), ephB = gen("X25519");
        KeyAgreement k1 = KeyAgreement.getInstance("X25519"); k1.init(ephA.getPrivate()); k1.doPhase(ephB.getPublic(), true);
        byte[] secretAB = k1.generateSecret();
        KeyAgreement k2 = KeyAgreement.getInstance("X25519");
        boolean fs;
        try { k2.init(idB.getPrivate()); fs = false; } catch (Exception e) { fs = true; put("fs_identity_as_x25519", e.getClass().getSimpleName()); }
        put("fs_shared_len", secretAB.length);
        put("forward_secrecy", fs);
        // RSA key transport (jak TLS 1.2 RSA): nagranie + klucz prywatny serwera = odszyfrowany klucz sesji
        KeyPair rsa = KeyPairGenerator.getInstance("RSA").genKeyPair();
        SecretKey sessionKey = KeyGenerator.getInstance("AES").generateKey();
        Cipher wrap = Cipher.getInstance("RSA/ECB/OAEPWithSHA-256AndMGF1Padding"); wrap.init(Cipher.ENCRYPT_MODE, rsa.getPublic());
        byte[] recorded = wrap.doFinal(sessionKey.getEncoded());
        Cipher unwrap = Cipher.getInstance("RSA/ECB/OAEPWithSHA-256AndMGF1Padding"); unwrap.init(Cipher.DECRYPT_MODE, rsa.getPrivate());
        put("rsa_transport_recovered", java.util.Arrays.equals(unwrap.doFinal(recorded), sessionKey.getEncoded()));
        // ---------- 5. RSA OAEP vs PKCS#1 v1.5: deterministyczność i limity
        KeyPairGenerator rg = KeyPairGenerator.getInstance("RSA"); rg.initialize(2048);
        KeyPair r2048 = rg.generateKeyPair();
        Cipher oaep = Cipher.getInstance("RSA/ECB/OAEPPadding");
        oaep.init(Cipher.ENCRYPT_MODE, r2048.getPublic(), new OAEPParameterSpec("SHA-256", "MGF1", MGF1ParameterSpec.SHA256, PSource.PSpecified.DEFAULT));
        byte[] o1 = oaep.doFinal("TAK".getBytes()); byte[] o2 = oaep.doFinal("TAK".getBytes());
        put("oaep_randomized", !java.util.Arrays.equals(o1, o2));
        put("rsa2048_ct_len", o1.length);
        try { oaep.doFinal(new byte[191]); put("oaep_max", "191?"); } catch (Exception e) { put("oaep_190_ok_191", e.getClass().getSimpleName()); }
        put("oaep_max_sha256", 256 - 2 * 32 - 2);
        put("pkcs1_max", 256 - 11);
        // ---------- 6. rozmiary i wydajność podpisów
        String[][] algs = {{"RSA", "3072", "SHA256withRSA"}, {"RSA", "2048", "RSASSA-PSS"}, {"EC", "secp256r1", "SHA256withECDSA"}, {"Ed25519", "", "Ed25519"}};
        StringBuilder perf = new StringBuilder();
        byte[] doc = new byte[1024]; RNG.nextBytes(doc);
        for (String[] a : algs) {
            KeyPairGenerator g = KeyPairGenerator.getInstance(a[0]);
            if (a[0].equals("RSA")) g.initialize(Integer.parseInt(a[1]));
            else if (a[0].equals("EC")) g.initialize(new ECGenParameterSpec(a[1]));
            long t0 = System.nanoTime(); KeyPair kp = null; for (int i = 0; i < 3; i++) kp = g.generateKeyPair(); double kg = (System.nanoTime() - t0) / 3e6;
            Signature sg = Signature.getInstance(a[2]);
            if (a[2].equals("RSASSA-PSS")) sg.setParameter(new java.security.spec.PSSParameterSpec("SHA-256", "MGF1", MGF1ParameterSpec.SHA256, 32, 1));
            byte[] sig = null;
            for (int w = 0; w < 300; w++) { sg.initSign(kp.getPrivate()); sg.update(doc); sig = sg.sign(); }
            long t1 = System.nanoTime(); int n = 300; for (int i = 0; i < n; i++) { sg.initSign(kp.getPrivate()); sg.update(doc); sig = sg.sign(); } double sps = n / ((System.nanoTime() - t1) / 1e9);
            for (int w = 0; w < 300; w++) { sg.initVerify(kp.getPublic()); sg.update(doc); sg.verify(sig); }
            long t2 = System.nanoTime(); for (int i = 0; i < n; i++) { sg.initVerify(kp.getPublic()); sg.update(doc); sg.verify(sig); } double vps = n / ((System.nanoTime() - t2) / 1e9);
            perf.append(a[2]).append(a[1].isEmpty() ? "" : " " + a[1]).append("|").append(kp.getPublic().getEncoded().length).append("|").append(sig.length)
                .append("|").append(Math.round(kg * 10) / 10.0).append("|").append(Math.round(sps)).append("|").append(Math.round(vps)).append(";");
        }
        put("sig_perf", perf.toString());
        // ---------- 7. TLS 1.3 w JDK dla porównania (keystore z keytool)
        File ks = File.createTempFile("lab17", ".p12"); ks.delete();
        String keytool = System.getProperty("java.home") + File.separator + "bin" + File.separator + "keytool";
        Process p = new ProcessBuilder(keytool, "-genkeypair", "-alias", "srv", "-keyalg", "EC", "-groupname", "secp256r1", "-dname", "CN=localhost",
                "-ext", "SAN=dns:localhost", "-validity", "2", "-keystore", ks.getPath(), "-storetype", "PKCS12", "-storepass", "changeit").redirectErrorStream(true).start();
        p.getInputStream().readAllBytes(); p.waitFor();
        KeyStore store = KeyStore.getInstance("PKCS12"); try (FileInputStream fi = new FileInputStream(ks)) { store.load(fi, "changeit".toCharArray()); }
        KeyManagerFactory kmf = KeyManagerFactory.getInstance("PKIX"); kmf.init(store, "changeit".toCharArray());
        TrustManagerFactory tmf = TrustManagerFactory.getInstance("PKIX"); tmf.init(store);
        SSLContext ctx = SSLContext.getInstance("TLSv1.3"); ctx.init(kmf.getKeyManagers(), tmf.getTrustManagers(), null);
        try (SSLServerSocket tss = (SSLServerSocket) ctx.getServerSocketFactory().createServerSocket(0, 1, InetAddress.getLoopbackAddress())) {
            CompletableFuture<Void> srv = CompletableFuture.runAsync(() -> { try (SSLSocket s = (SSLSocket) tss.accept()) { s.startHandshake(); s.getOutputStream().write(1); s.getOutputStream().flush(); s.getInputStream().read(); } catch (Exception e) { } });
            try (SSLSocket c = (SSLSocket) ctx.getSocketFactory().createSocket(InetAddress.getLoopbackAddress(), tss.getLocalPort())) {
                long t = System.nanoTime(); c.startHandshake(); double ms = (System.nanoTime() - t) / 1e6;
                c.getInputStream().read(); c.getOutputStream().write(1);
                put("tls", c.getSession().getProtocol() + " " + c.getSession().getCipherSuite());
                put("tls_hs_ms", Math.round(ms * 10) / 10.0);
                put("tls_named_groups_default", String.join(",", java.util.Arrays.copyOf(c.getSSLParameters().getNamedGroups(), 4)));
            }
            srv.join();
        }
        ks.delete();
        put("java", System.getProperty("java.version"));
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
}
