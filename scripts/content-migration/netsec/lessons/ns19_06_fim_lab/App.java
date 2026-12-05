import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;

/** Aplikacja z labu 19/06 — prosta usługa HTTP pakowana do app.jar. */
public class App {
    public static void main(String[] args) throws Exception {
        HttpServer s = HttpServer.create(new InetSocketAddress(8080), 0);
        s.createContext("/", ex -> {
            byte[] b = ("orders-service " + "1.4.2" + "\n").getBytes();
            ex.sendResponseHeaders(200, b.length);
            ex.getResponseBody().write(b);
            ex.close();
        });
        s.start();
    }
}
