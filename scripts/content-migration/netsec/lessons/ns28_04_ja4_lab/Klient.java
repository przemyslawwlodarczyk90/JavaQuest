import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

/** Klient labu 28/04: java Klient http|url adres ile. Zaufanie: magazyn z CA labu podany przez javax.net.ssl.trustStore. */
public class Klient {
    public static void main(String[] a) throws Exception {
        URI u = URI.create(a[1]);
        for (int i = 0; i < Integer.parseInt(a[2]); i++) {
            if (a[0].equals("http")) {
                try (HttpClient h = HttpClient.newHttpClient()) {      // nowy klient = nowe połączenie i pełne uzgodnienie
                    System.out.println(h.send(HttpRequest.newBuilder(u).build(), HttpResponse.BodyHandlers.ofString()).version());
                }
            } else {
                HttpURLConnection c = (HttpURLConnection) u.toURL().openConnection();
                c.setRequestProperty("Connection", "close");
                try (InputStream in = c.getInputStream()) {
                    in.readAllBytes();
                }
                c.disconnect();
            }
            Thread.sleep(300);
        }
    }
}
