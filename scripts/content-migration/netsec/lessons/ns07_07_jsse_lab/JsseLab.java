import javax.net.ssl.*;
import java.io.*;
import java.nio.file.*;
import java.security.KeyStore;
import java.security.cert.X509Certificate;
import java.util.*;

/**
 * Lab 07/07: keystore, truststore i JSSE — serwer SSLServerSocket i klienci z różnym zaufaniem.
 * Uruchamiany przez ns07_07_jsse_lab.py, który przygotowuje PKCS12 (openssl + keytool).
 *   java JsseLab.java server <keystore.p12> <hasło> <portFile>
 *   java JsseLab.java client <port> <tryb> [truststore] [hasło]
 * Tryby klienta: default (cacerts JDK), props (javax.net.ssl.trustStore ustawione przez -D),
 * tmf (własny TrustManagerFactory z pliku), merged (cacerts + CA firmy w jednym KeyStore).
 */
public class JsseLab {
    public static void main(String[] a) throws Exception {
        if (a[0].equals("server")) server(a[1], a[2].toCharArray(), a[3]);
        else client(Integer.parseInt(a[1]), a[2], a.length > 3 ? a[3] : null, a.length > 4 ? a[4].toCharArray() : null);
    }

    static void server(String ks, char[] pw, String portFile) throws Exception {
        KeyStore k = KeyStore.getInstance("PKCS12");
        try (var in = Files.newInputStream(Path.of(ks))) { k.load(in, pw); }
        KeyManagerFactory kmf = KeyManagerFactory.getInstance(KeyManagerFactory.getDefaultAlgorithm());
        kmf.init(k, pw);
        SSLContext ctx = SSLContext.getInstance("TLSv1.3");
        ctx.init(kmf.getKeyManagers(), null, null);
        try (SSLServerSocket ss = (SSLServerSocket) ctx.getServerSocketFactory().createServerSocket(0)) {
            Files.writeString(Path.of(portFile), String.valueOf(ss.getLocalPort()));
            while (true) {
                try (SSLSocket s = (SSLSocket) ss.accept()) {
                    s.setSoTimeout(3000);
                    s.startHandshake();
                    s.getOutputStream().write("ok\n".getBytes());
                    s.getOutputStream().flush();
                } catch (IOException e) { /* klient odrzucił certyfikat */ }
            }
        }
    }

    static void client(int port, String mode, String ts, char[] pw) {
        try {
            SSLContext ctx;
            switch (mode) {
                case "default", "props" -> ctx = SSLContext.getDefault();
                case "tmf" -> {
                    KeyStore t = KeyStore.getInstance("PKCS12");
                    try (var in = Files.newInputStream(Path.of(ts))) { t.load(in, pw); }
                    TrustManagerFactory tmf = TrustManagerFactory.getInstance(TrustManagerFactory.getDefaultAlgorithm());
                    tmf.init(t);
                    ctx = SSLContext.getInstance("TLS"); ctx.init(null, tmf.getTrustManagers(), null);
                }
                case "merged" -> {
                    KeyStore merged = KeyStore.getInstance(KeyStore.getDefaultType());
                    merged.load(null, null);
                    KeyStore cacerts = KeyStore.getInstance(KeyStore.getDefaultType());
                    try (var in = Files.newInputStream(Path.of(System.getProperty("java.home"), "lib", "security", "cacerts"))) { cacerts.load(in, null); }
                    for (String al : Collections.list(cacerts.aliases())) merged.setCertificateEntry("jdk-" + al, cacerts.getCertificate(al));
                    KeyStore t = KeyStore.getInstance("PKCS12");
                    try (var in = Files.newInputStream(Path.of(ts))) { t.load(in, pw); }
                    for (String al : Collections.list(t.aliases())) merged.setCertificateEntry("atlas-" + al, t.getCertificate(al));
                    System.out.print("merged_entries=" + merged.size() + " jdk_entries=" + cacerts.size() + " ");
                    TrustManagerFactory tmf = TrustManagerFactory.getInstance(TrustManagerFactory.getDefaultAlgorithm());
                    tmf.init(merged);
                    ctx = SSLContext.getInstance("TLS"); ctx.init(null, tmf.getTrustManagers(), null);
                }
                default -> throw new IllegalArgumentException(mode);
            }
            SSLSocket s = (SSLSocket) ctx.getSocketFactory().createSocket("localhost", port);
            SSLParameters p = s.getSSLParameters();
            p.setEndpointIdentificationAlgorithm("HTTPS");
            p.setServerNames(List.of(new SNIHostName("api.atlas.test")));
            s.setSSLParameters(p);
            s.startHandshake();
            X509Certificate[] chain = (X509Certificate[]) s.getSession().getPeerCertificates();
            String line = new BufferedReader(new InputStreamReader(s.getInputStream())).readLine();
            System.out.println("OK " + s.getSession().getProtocol() + " chain=" + chain.length + " subject=" + chain[0].getSubjectX500Principal().getName() + " resp=" + line);
            s.close();
        } catch (Exception e) {
            Throwable r = e;
            while (r.getCause() != null) r = r.getCause();
            System.out.println("FAIL " + e.getClass().getSimpleName() + ": " + e.getMessage() + " | root=" + r.getClass().getSimpleName());
        }
    }
}
