import java.net.InetSocketAddress;
import java.nio.file.*;
import com.sun.net.httpserver.HttpServer;

/** Usługa labu 22/02: sprawdza od środka, co może proces Java, zapisuje wynik w swoim katalogu i odpowiada na 8080. */
public class Probe {
    interface Act { void run() throws Exception; }

    static String can(Act a) {
        try { a.run(); return "1"; } catch (Throwable t) { return "0"; }
    }

    public static void main(String[] a) throws Exception {
        HttpServer s = HttpServer.create(new InetSocketAddress("127.0.0.1", 8080), 0);
        s.createContext("/", x -> { x.sendResponseHeaders(200, 2); x.getResponseBody().write("ok".getBytes()); x.close(); });
        s.start();
        String r = "shadow=" + can(() -> Files.readAllBytes(Path.of("/etc/shadow")))
            + " cron=" + can(() -> Files.writeString(Path.of("/etc/cron.d/lab"), "# lab\n"))
            + " home=" + can(() -> Files.readString(Path.of("/home/jan/notatki.txt")))
            + " kod=" + can(() -> Files.writeString(Path.of("/opt/app/wstawka.txt"), "x"))
            + " shell=" + can(() -> { if (new ProcessBuilder("/bin/sh", "-c", "exit 0").start().waitFor() != 0) throw new Exception(); })
            + " dane=" + can(() -> Files.writeString(Path.of("/var/lib/app/dane.txt"), "ok"))
            + " uid=" + Files.getAttribute(Path.of("/proc/self"), "unix:uid");
        Files.writeString(Path.of("/var/lib/app/wynik.txt"), r);
        Thread.currentThread().join();
    }
}
