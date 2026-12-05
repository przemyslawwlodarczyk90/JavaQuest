import java.net.InetSocketAddress;
import java.net.Socket;
import java.nio.file.Files;
import java.nio.file.Path;

/**
 * Usługa „aplikacji Java” w labie 19/03. Tryb normal: czyta konfigurację i łączy się z bazą (127.0.0.1:5432).
 * Tryb payload: to samo, a potem — jak po udanym RCE (np. deserializacja) — uruchamia polecenie powłoki.
 */
public class App {
    public static void main(String[] args) throws Exception {
        String cfg = Files.readString(Path.of("/opt/app/application.properties"));
        try (Socket s = new Socket()) {
            s.connect(new InetSocketAddress("127.0.0.1", 5432), 500);
        } catch (Exception e) {
            System.out.println("db: " + e.getClass().getSimpleName());
        }
        System.out.println("config lines: " + cfg.lines().count());
        if (args.length > 1 && args[0].equals("payload")) {
            Process p = new ProcessBuilder("/bin/sh", "-c", args[1]).inheritIO().start();
            p.waitFor();
        }
    }
}
