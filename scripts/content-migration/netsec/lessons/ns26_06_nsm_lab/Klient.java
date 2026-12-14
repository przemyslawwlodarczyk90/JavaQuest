import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.security.cert.X509Certificate;
import javax.net.ssl.SSLContext;
import javax.net.ssl.TrustManager;
import javax.net.ssl.X509TrustManager;

/** Usługa wewnętrzna w labie 26/06: java.net.http.HttpClient (JDK 25) odpytuje sklep po HTTPS. Zaufanie do certyfikatu labu wyłączone TYLKO tu. */
public class Klient {
    public static void main(String[] args) throws Exception {
        TrustManager[] wszystko = {new X509TrustManager() {
            public void checkClientTrusted(X509Certificate[] c, String a) { }
            public void checkServerTrusted(X509Certificate[] c, String a) { }
            public X509Certificate[] getAcceptedIssuers() { return new X509Certificate[0]; }
        }};
        SSLContext ssl = SSLContext.getInstance("TLS");
        ssl.init(null, wszystko, null);
        for (int i = 0; i < 5; i++) {
            // nowy klient = nowe połączenie TLS (osobny przepływ w sieci)
            try (HttpClient http = HttpClient.newBuilder().sslContext(ssl).version(HttpClient.Version.HTTP_1_1).build()) {
                HttpRequest req = HttpRequest.newBuilder(URI.create("https://app:8443/api/produkty")).header("User-Agent", "zamowienia-serwis/2.3 (Java)").build();
                HttpResponse<String> r = http.send(req, HttpResponse.BodyHandlers.ofString());
                System.out.println(r.statusCode());
            }
            Thread.sleep(1500);
        }
    }
}
