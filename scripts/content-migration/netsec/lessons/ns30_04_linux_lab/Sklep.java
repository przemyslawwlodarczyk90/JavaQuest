import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;

/** Mała usługa labu. Punkt /pdf uruchamia program pomocniczy, /lab udaje skutek włamania (stały, nieszkodliwy skrypt). */
public class Sklep {
    public static void main(String[] a) throws Exception {
        var s = HttpServer.create(new InetSocketAddress(a.length > 0 ? Integer.parseInt(a[0]) : 8080), 0);
        s.createContext("/", w -> { w.sendResponseHeaders(204, -1); w.close(); });
        s.createContext("/pdf", w -> { uruchom("/opt/app/pdf.sh"); w.sendResponseHeaders(202, -1); w.close(); });
        if (System.getenv("LAB_INCYDENT") != null)
            s.createContext("/lab", w -> { uruchom("/opt/app/incydent.sh"); w.sendResponseHeaders(202, -1); w.close(); });
        s.start();
        if (System.getenv("LAB_BAZA") != null) baza = new java.net.Socket(System.getenv("LAB_BAZA"), 5432);   // stałe połączenie z bazą
    }
    static java.net.Socket baza;

    static void uruchom(String skrypt) throws java.io.IOException {
        new ProcessBuilder("sh", skrypt).redirectErrorStream(true).redirectOutput(ProcessBuilder.Redirect.DISCARD).start();
    }
}
