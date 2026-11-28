import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.util.concurrent.Executors;

/** Partner laboratorium 12/10: GET /slow odpowiada po 1 s; serwer JDK na wątkach wirtualnych (bez limitu współbieżności). */
public class Partner {
    public static void main(String[] a) throws Exception {
        HttpServer s = HttpServer.create(new InetSocketAddress(8080), 4096);
        s.setExecutor(Executors.newVirtualThreadPerTaskExecutor());
        s.createContext("/slow", ex -> {
            try { Thread.sleep(1000); } catch (InterruptedException e) { }
            byte[] b = "ok".getBytes();
            ex.sendResponseHeaders(200, b.length);
            ex.getResponseBody().write(b);
            ex.close();
        });
        s.createContext("/health", ex -> { ex.sendResponseHeaders(200, 2); ex.getResponseBody().write("UP".getBytes()); ex.close(); });
        s.start();
        System.out.println("READY");
    }
}
