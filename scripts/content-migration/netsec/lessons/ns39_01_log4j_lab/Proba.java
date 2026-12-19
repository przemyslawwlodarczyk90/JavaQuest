import java.io.ByteArrayOutputStream;
import java.io.PrintStream;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicInteger;

/** Nasłuch „kanarek” na 127.0.0.1 liczy połączenia i od razu je zamyka. Nie wysyła żadnej odpowiedzi ani kodu. */
public class Proba {
    static final AtomicInteger POLACZENIA = new AtomicInteger();

    public static void main(String[] a) throws Exception {
        var gniazdo = new ServerSocket(0, 50, InetAddress.getLoopbackAddress());
        var t = new Thread(() -> {
            while (true) {
                try (var s = gniazdo.accept()) { POLACZENIA.incrementAndGet(); } catch (Exception e) { return; }
            }
        });
        t.setDaemon(true);
        t.start();
        var stary = System.out;
        var buf = new ByteArrayOutputStream();
        System.setOut(new PrintStream(buf, true, StandardCharsets.UTF_8));
        System.setErr(new PrintStream(new ByteArrayOutputStream()));
        var log = org.apache.logging.log4j.LogManager.getLogger("proba");
        String tekst = "${jndi:ldap://127.0.0.1:" + gniazdo.getLocalPort() + "/kanarek}";
        log.error("szukano kursu: {}", tekst);
        log.error("szukano kursu: {}", "${java:version}");          // niewinny lookup: czy log wykonuje wpisany tekst?
        Thread.sleep(300);
        gniazdo.close();
        String w = buf.toString(StandardCharsets.UTF_8);
        boolean zamienia = !w.contains("${java:version}");
        stary.println("{\"polaczenia\": " + POLACZENIA.get() + ", \"lookup_w_tresci\": " + zamienia + "}");
        stary.flush();
        System.exit(0);
    }
}
