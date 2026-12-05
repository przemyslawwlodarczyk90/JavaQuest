import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

/**
 * Usługa dla labu 19/07. /read?f=, /write?f=, /exec?cmd= symulują to, co atakujący zrobi po RCE w aplikacji
 * (odczyt sekretów, zapis trwałości, uruchomienie powłoki). Odpowiedź: OK … albo DENIED: wyjątek.
 * Tylko do izolowanego labu.
 */
public class MacApp {
    static String arg(String q) {
        return URLDecoder.decode(q.substring(q.indexOf('=') + 1), StandardCharsets.UTF_8);
    }

    public static void main(String[] args) throws Exception {
        HttpServer s = HttpServer.create(new InetSocketAddress(8080), 0);
        s.createContext("/", ex -> {
            String p = ex.getRequestURI().getPath(), q = ex.getRequestURI().getRawQuery(), body;
            try {
                if (p.equals("/read")) {
                    body = "OK " + Files.readAllLines(Path.of(arg(q))).get(0).replaceAll(":.*", ":***");
                } else if (p.equals("/write")) {
                    Files.writeString(Path.of(arg(q)), "lab19\n");
                    body = "OK zapisano";
                } else if (p.equals("/exec")) {
                    Process pr = new ProcessBuilder("/bin/sh", "-c", arg(q)).redirectErrorStream(true).start();
                    body = "OK " + new String(pr.getInputStream().readAllBytes()).trim() + " (exit " + pr.waitFor() + ")";
                } else {
                    body = "OK user=" + System.getProperty("user.name");
                }
            } catch (Exception e) {
                body = "DENIED: " + e.getClass().getSimpleName() + ": " + String.valueOf(e.getMessage()).split("\n")[0];
            }
            byte[] b = (body + "\n").getBytes(StandardCharsets.UTF_8);
            ex.sendResponseHeaders(200, b.length);
            ex.getResponseBody().write(b);
            ex.close();
        });
        s.start();
        System.out.println("LISTENING");
    }
}
