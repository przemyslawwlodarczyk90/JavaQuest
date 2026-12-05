import com.sun.net.httpserver.HttpServer;
import java.io.ByteArrayOutputStream;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;

/**
 * Usługa w kontenerze dla labu 19/04. /hello — zwykłe żądanie. /debug?cmd=... — CELOWO podatny punkt końcowy
 * (symulacja RCE: zapomniany endpoint diagnostyczny przekazujący parametr do powłoki). Tylko do izolowanego labu.
 */
public class App {
    public static void main(String[] args) throws Exception {
        HttpServer s = HttpServer.create(new InetSocketAddress(8080), 0);
        s.createContext("/hello", ex -> {
            byte[] b = "ok\n".getBytes(StandardCharsets.UTF_8);
            ex.sendResponseHeaders(200, b.length);
            ex.getResponseBody().write(b);
            ex.close();
        });
        s.createContext("/debug", ex -> {
            String q = ex.getRequestURI().getRawQuery();
            String cmd = URLDecoder.decode(q.substring(q.indexOf('=') + 1), StandardCharsets.UTF_8);
            int code = 200;
            String body;
            try {
                Process p = new ProcessBuilder("/bin/sh", "-c", cmd).redirectErrorStream(true).start();
                ByteArrayOutputStream bo = new ByteArrayOutputStream();
                p.getInputStream().transferTo(bo);
                body = "exit=" + p.waitFor() + "\n" + bo.toString(StandardCharsets.UTF_8);
            } catch (Exception e) {
                code = 500;
                body = "error: " + e.getClass().getSimpleName() + ": " + e.getMessage() + "\n";
            }
            byte[] b = body.getBytes(StandardCharsets.UTF_8);
            ex.sendResponseHeaders(code, b.length);
            ex.getResponseBody().write(b);
            ex.close();
        });
        s.start();
        System.out.println("LISTENING");
    }
}
