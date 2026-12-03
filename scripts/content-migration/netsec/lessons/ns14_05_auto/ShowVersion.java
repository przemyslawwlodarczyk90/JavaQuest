import com.jcraft.jsch.ChannelShell;
import com.jcraft.jsch.JSch;
import com.jcraft.jsch.JSchException;
import com.jcraft.jsch.Session;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Lab 14/05: to samo zbieranie faktów z Javy — JSch (fork mwiede), powłoka interaktywna, pula wątków (Java 17 z Debiana). */
public class ShowVersion {
    record Facts(String host, boolean ok, String version, String model, String error, long millis) {
        String json() {
            return "{\"host\":\"" + host + "\",\"ok\":" + ok + ",\"version\":" + q(version) + ",\"model\":" + q(model)
                    + ",\"error\":" + q(error) + ",\"millis\":" + millis + "}";
        }
        static String q(String s) { return s == null ? "null" : "\"" + s.replace("\"", "'") + "\""; }
    }

    static Facts collect(String host, String user, String pass, String knownHosts) {
        long t = System.nanoTime();
        Session s = null;
        try {
            JSch jsch = new JSch();
            jsch.setKnownHosts(knownHosts);                 // weryfikacja klucza hosta — bez StrictHostKeyChecking=no
            s = jsch.getSession(user, host, 22);
            s.setPassword(pass);
            s.connect(3000);
            ChannelShell ch = (ChannelShell) s.openChannel("shell");
            InputStream in = ch.getInputStream();
            OutputStream out = ch.getOutputStream();
            ch.connect(3000);
            out.write("terminal length 0\nshow version\nexit\n".getBytes(StandardCharsets.UTF_8));
            out.flush();
            ByteArrayOutputStream buf = new ByteArrayOutputStream();
            byte[] b = new byte[4096];
            long deadline = System.currentTimeMillis() + 5000;
            while (System.currentTimeMillis() < deadline) {
                while (in.available() > 0) buf.write(b, 0, in.read(b));
                if (ch.isClosed()) break;
                Thread.sleep(20);
            }
            String text = buf.toString(StandardCharsets.UTF_8);
            Matcher v = Pattern.compile("Version (\\S+)").matcher(text);
            Matcher m = Pattern.compile("Model number: (\\S+)").matcher(text);
            return new Facts(host, true, v.find() ? v.group(1) : null, m.find() ? m.group(1) : null, null, (System.nanoTime() - t) / 1_000_000);
        } catch (JSchException e) {
            return new Facts(host, false, null, null, e.getMessage(), (System.nanoTime() - t) / 1_000_000);
        } catch (Exception e) {
            return new Facts(host, false, null, null, e.toString(), (System.nanoTime() - t) / 1_000_000);
        } finally {
            if (s != null) s.disconnect();
        }
    }

    public static void main(String[] args) throws Exception {
        String pass = System.getenv("NET_PASS");
        String[] hosts = args[0].split(",");
        String kh = args[1];
        long t = System.nanoTime();
        List<String> rows = new ArrayList<>();
        // Java 17 w obrazie Debiana; od Java 21: try (var pool = Executors.newVirtualThreadPerTaskExecutor()) { ... }
        ExecutorService pool = Executors.newFixedThreadPool(hosts.length);
        try {
            List<Future<Facts>> fs = new ArrayList<>();
            for (String h : hosts) fs.add(pool.submit(() -> collect(h, "netops", pass, kh)));
            for (Future<Facts> f : fs) rows.add(f.get().json());
        } finally {
            pool.shutdown();
        }
        Facts bad = collect(hosts[0], "netops", "zle-haslo", kh);
        System.out.println("{\"java\":\"" + System.getProperty("java.version") + "\",\"total_ms\":" + (System.nanoTime() - t) / 1_000_000
                + ",\"devices\":[" + String.join(",", rows) + "],\"bad_password\":" + bad.json() + "}");
    }
}
