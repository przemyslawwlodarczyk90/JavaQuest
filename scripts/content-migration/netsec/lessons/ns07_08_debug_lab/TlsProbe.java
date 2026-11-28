import javax.net.ssl.*;
import java.io.*;
import java.nio.file.*;
import java.security.KeyStore;
import java.security.cert.*;
import java.util.*;

/**
 * Lab 07/08: sonda TLS w Javie — łączy się jak typowy klient i wypisuje wyjątek oraz przyczynę.
 * java TlsProbe.java <port> <host> <ca.pem> <protokoły|-> <zestawy|-> [client.p12 hasło]
 */
public class TlsProbe {
    public static void main(String[] a) throws Exception {
        int port = Integer.parseInt(a[0]);
        String host = a[1];
        KeyStore ts = KeyStore.getInstance("PKCS12");
        ts.load(null, null);
        try (var in = Files.newInputStream(Path.of(a[2]))) {
            int i = 0;
            for (Certificate c : CertificateFactory.getInstance("X.509").generateCertificates(in)) ts.setCertificateEntry("ca" + i++, c);
        }
        TrustManagerFactory tmf = TrustManagerFactory.getInstance(TrustManagerFactory.getDefaultAlgorithm());
        tmf.init(ts);
        KeyManager[] km = null;
        if (a.length > 6) {
            KeyStore ks = KeyStore.getInstance("PKCS12");
            try (var in = Files.newInputStream(Path.of(a[5]))) { ks.load(in, a[6].toCharArray()); }
            KeyManagerFactory kmf = KeyManagerFactory.getInstance(KeyManagerFactory.getDefaultAlgorithm());
            kmf.init(ks, a[6].toCharArray());
            km = kmf.getKeyManagers();
        }
        SSLContext ctx = SSLContext.getInstance("TLS");
        ctx.init(km, tmf.getTrustManagers(), null);
        // nazwa hosta przypięta do 127.0.0.1 bez DNS — JSSE weryfikuje certyfikat względem tej nazwy
        java.net.InetAddress addr = java.net.InetAddress.getByAddress(host, new byte[]{127, 0, 0, 1});
        try (SSLSocket s = (SSLSocket) ctx.getSocketFactory().createSocket(addr, port)) {
            SSLParameters p = s.getSSLParameters();
            p.setEndpointIdentificationAlgorithm("HTTPS");
            p.setServerNames(List.of(new SNIHostName(host)));
            if (!a[3].equals("-")) p.setProtocols(a[3].split(","));
            if (!a[4].equals("-")) p.setCipherSuites(a[4].split(","));
            s.setSSLParameters(p);
            // weryfikacja nazwy względem hosta — podmieniamy peerHost przez SNI + własny HostnameVerifier nie jest potrzebny:
            // JSSE porównuje z nazwą z SNI, gdy socket utworzono po adresie IP
            s.startHandshake();
            s.setSoTimeout(3000);
            int r = s.getInputStream().read();
            System.out.println("OK " + s.getSession().getProtocol() + " " + s.getSession().getCipherSuite() + " read=" + r);
        } catch (Exception e) {
            Throwable root = e;
            while (root.getCause() != null) root = root.getCause();
            System.out.println("FAIL " + e.getClass().getSimpleName() + ": " + e.getMessage()
                    + (root != e ? " || " + root.getClass().getSimpleName() + ": " + root.getMessage() : ""));
        }
    }
}
