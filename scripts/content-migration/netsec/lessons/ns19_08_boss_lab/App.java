import com.sun.net.httpserver.HttpServer;
import java.io.FileWriter;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.time.Instant;

/**
 * Usługa „orders” dla labu 19/08 (Boss). Zapisuje access log (czas, IP, metoda, ścieżka z zapytaniem, status).
 * /debug?cmd= to CELOWO podatny, zapomniany endpoint diagnostyczny (RCE) — tylko do izolowanego labu.
 * Wersja naprawiona (-Dfixed=true) zwraca 404 dla /debug.
 */
public class App {
    static synchronized void log(String ip, String m, String uri, int st) {
        String line = Instant.now() + " " + ip + " " + m + " " + uri + " " + st;
        try (FileWriter w = new FileWriter("/var/log/app/access.log", true)) {
            w.write(line + "\n");
        } catch (Exception ignored) {
        }
        // kopia na bieżąco do centralnego kolektora (jak appender Logback do SIEM) — UDP 127.0.0.1:5140
        try (DatagramSocket ds = new DatagramSocket()) {
            byte[] b = line.getBytes(StandardCharsets.UTF_8);
            ds.send(new DatagramPacket(b, b.length, InetAddress.getLoopbackAddress(), 5140));
        } catch (Exception ignored) {
        }
    }

    public static void main(String[] args) throws Exception {
        boolean fixed = Boolean.getBoolean("fixed");
        HttpServer s = HttpServer.create(new InetSocketAddress(8080), 0);
        s.createContext("/", ex -> {
            String uri = ex.getRequestURI().toString(), path = ex.getRequestURI().getPath();
            String ip = ex.getRemoteAddress().getAddress().getHostAddress();
            int st = 200;
            String body;
            if (path.equals("/api/orders")) {
                body = "[{\"id\":1,\"total\":120.5}]";
            } else if (path.equals("/debug") && !fixed) {
                String q = ex.getRequestURI().getRawQuery();
                String cmd = URLDecoder.decode(q.substring(q.indexOf('=') + 1), StandardCharsets.UTF_8);
                try {
                    Process p = new ProcessBuilder("/bin/sh", "-c", cmd).redirectErrorStream(true).start();
                    body = new String(p.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
                    p.waitFor();
                } catch (Exception e) {
                    st = 500;
                    body = e.toString();
                }
            } else if (path.equals("/")) {
                body = "orders-service 2.3.1";
            } else {
                st = 404;
                body = "not found";
            }
            log(ip, ex.getRequestMethod(), uri, st);
            byte[] b = body.getBytes(StandardCharsets.UTF_8);
            ex.sendResponseHeaders(st, b.length);
            ex.getResponseBody().write(b);
            ex.close();
        });
        s.start();
        System.out.println("LISTENING fixed=" + fixed);
    }
}
