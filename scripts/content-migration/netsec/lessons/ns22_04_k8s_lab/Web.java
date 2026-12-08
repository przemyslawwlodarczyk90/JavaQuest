import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;

/** Najmniejsza aplikacja HTTP: odpowiada „ok”. Kompilowana na hoście i montowana w podzie jako ConfigMap. */
public class Web {
    public static void main(String[] a) throws Exception {
        HttpServer s = HttpServer.create(new InetSocketAddress(8080), 0);
        s.createContext("/", e -> {
            e.sendResponseHeaders(200, 2);
            e.getResponseBody().write("ok".getBytes());
            e.close();
        });
        s.start();
    }
}
