import java.io.InputStream;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.SocketTimeoutException;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.apache.logging.log4j.ThreadContext;

/**
 * Sonda weryfikacji mitygacji Log4Shell (CVE-2021-44228, CVE-2021-45046). Nie wysyła żadnego ładunku: lokalny
 * nasłuch na 127.0.0.1 tylko odnotowuje, czy biblioteka próbuje nawiązać połączenie LDAP (pierwszy bajt 0x30 = BER).
 * Wektor „wiadomosc”: ciąg ${jndi:...} w treści komunikatu logu. Wektor „kontekst”: ten sam ciąg w ThreadContext,
 * a wzorzec w log4j2.xml odwołuje się do $${ctx:user} (scenariusz CVE-2021-45046).
 * Uruchom: java -cp "libs/log4j-api.jar;libs/log4j-core.jar;." Log4jProbe.java   (wynik: jeden wiersz JSON)
 */
public class Log4jProbe {
    static String probe(Runnable logCall) throws Exception {
        try (ServerSocket ss = new ServerSocket(0, 5, InetAddress.getLoopbackAddress())) {
            ss.setSoTimeout(2500);
            System.setProperty("probe.port", String.valueOf(ss.getLocalPort()));
            Thread t = new Thread(logCall);
            t.setDaemon(true);
            t.start();
            try (Socket s = ss.accept()) {
                s.setSoTimeout(1500);
                InputStream in = s.getInputStream();
                int b = in.read();
                return b < 0 ? "polaczenie" : String.format("polaczenie 0x%02x", b);
            } catch (SocketTimeoutException e) {
                return "brak";
            }
        }
    }

    public static void main(String[] args) throws Exception {
        Logger log = LogManager.getLogger("zamowienia");
        String version = org.apache.logging.log4j.core.LoggerContext.class.getPackage().getImplementationVersion();
        boolean jndiClass;
        try {
            Class.forName("org.apache.logging.log4j.core.lookup.JndiLookup");
            jndiClass = true;
        } catch (ClassNotFoundException e) {
            jndiClass = false;
        }
        String msg = probe(() -> {
            String p = "${jndi:ldap://127.0.0.1:" + System.getProperty("probe.port") + "/a}";
            log.info("Nowe zamowienie, klient: {}", p);
        });
        String ctx = probe(() -> {
            String p = "${jndi:ldap://127.0.0.1:" + System.getProperty("probe.port") + "/b}";
            ThreadContext.put("user", p);
            log.info("Logowanie uzytkownika");
            ThreadContext.clearAll();
        });
        System.out.println("{\"wersja\":\"" + version + "\",\"klasa_JndiLookup\":" + jndiClass + ",\"noLookups\":\""
                + System.getProperty("log4j2.formatMsgNoLookups", "") + "\",\"java\":\"" + Runtime.version().feature()
                + "\",\"wiadomosc\":\"" + msg + "\",\"kontekst\":\"" + ctx + "\"}");
        System.exit(0);
    }
}
