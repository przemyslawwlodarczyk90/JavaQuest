import javax.net.ssl.SSLContext;
import javax.net.ssl.SSLSession;
import javax.net.ssl.TrustManagerFactory;
import java.io.FileInputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.security.KeyStore;
import java.security.cert.CertificateFactory;
import java.security.cert.X509Certificate;
import java.time.Duration;
import java.time.Instant;

/** Sonda 17/08: łączy się po HTTPS z zaufaniem tylko do root CA labu, wypisuje JSON: numer seryjny, ważność, wystawca, PID aplikacji. */
public class CertProbe {
    public static void main(String[] a) {
        try {
            KeyStore ts = KeyStore.getInstance("PKCS12"); ts.load(null, null);
            try (FileInputStream f = new FileInputStream(a[0])) { ts.setCertificateEntry("root", CertificateFactory.getInstance("X.509").generateCertificate(f)); }
            TrustManagerFactory tmf = TrustManagerFactory.getInstance("PKIX"); tmf.init(ts);
            SSLContext ctx = SSLContext.getInstance("TLS"); ctx.init(null, tmf.getTrustManagers(), null);
            HttpClient c = HttpClient.newBuilder().sslContext(ctx).connectTimeout(Duration.ofSeconds(3)).build();
            HttpResponse<String> r = c.send(HttpRequest.newBuilder(URI.create(a[1])).timeout(Duration.ofSeconds(5)).build(), HttpResponse.BodyHandlers.ofString());
            SSLSession s = r.sslSession().orElseThrow();
            X509Certificate x = (X509Certificate) s.getPeerCertificates()[0];
            long left = Duration.between(Instant.now(), x.getNotAfter().toInstant()).toSeconds();
            long total = Duration.between(x.getNotBefore().toInstant(), x.getNotAfter().toInstant()).toSeconds();
            System.out.println("{\"ok\":true,\"serial\":\"" + x.getSerialNumber().toString(16) + "\",\"notBefore\":\"" + x.getNotBefore().toInstant()
                    + "\",\"notAfter\":\"" + x.getNotAfter().toInstant() + "\",\"lifetime_s\":" + total + ",\"left_s\":" + left + ",\"issuer\":\"" + x.getIssuerX500Principal().getName()
                    + "\",\"subject\":\"" + x.getSubjectX500Principal().getName() + "\",\"chain\":" + s.getPeerCertificates().length + ",\"protocol\":\"" + s.getProtocol()
                    + "\",\"info\":" + r.body() + "}");
        } catch (Exception e) {
            Throwable t = e; while (t.getCause() != null) t = t.getCause();
            System.out.println("{\"ok\":false,\"error\":\"" + (t.getClass().getSimpleName() + ": " + t.getMessage()).replace("\"", "'").replace("\\", "/") + "\"}");
        }
        System.exit(0);
    }
}
