import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;

/** Minimalna usługa HTTP dla labu 19/01: pokazuje, jako kto działa i na jakim porcie nasłuchuje. */
public class Server {
    public static void main(String[] args) throws Exception {
        int port = Integer.parseInt(args[0]);
        HttpServer s;
        try {
            s = HttpServer.create(new InetSocketAddress(port), 0);
        } catch (java.io.IOException e) {
            System.out.println("BIND_ERROR " + e.getClass().getSimpleName() + ": " + e.getMessage());
            System.exit(1);
            return;
        }
        s.createContext("/", ex -> {
            byte[] b = ("user=" + System.getProperty("user.name") + " port=" + port + "\n").getBytes(StandardCharsets.UTF_8);
            ex.sendResponseHeaders(200, b.length);
            ex.getResponseBody().write(b);
            ex.close();
        });
        s.start();
        System.out.println("LISTENING " + port);
    }
}
