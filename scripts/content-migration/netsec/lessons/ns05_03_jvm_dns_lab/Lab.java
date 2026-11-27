package lab;

import java.net.InetAddress;
import java.net.UnknownHostException;
import java.net.spi.InetAddressResolver;
import java.net.spi.InetAddressResolverProvider;
import java.security.Security;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Stream;

/**
 * Lab 05/03: pamięć DNS w JVM zmierzona na prawdziwym InetAddress.
 *
 * Własny resolver (SPI z JEP 418, JDK 18+) podstawia odpowiedzi zależne od czasu i liczy wywołania.
 * Każdy scenariusz działa w osobnej JVM, bo polityka pamięci (networkaddress.cache.*) jest czytana raz.
 * Próbki co 600 ms: 0,0 0,6 1,2 1,8 2,4 3,0 s — z dala od granic TTL, więc wynik jest powtarzalny.
 *
 * Kompilacja i uruchomienie (JDK 21+):
 *   javac -d out Lab.java && cp -r META-INF out/ && java -cp out lab.Lab [--json]
 */
public class Lab {
    static final String HOST = "api.atlas.example";
    static final long START = System.nanoTime();
    static final AtomicInteger CALLS = new AtomicInteger();
    static volatile String scenario = "";

    static double now() { return (System.nanoTime() - START) / 1e9; }

    /** Strefa „zmienia się” po 0,3 s: .80 → .90. Scenariusze nx i stale mają inne zachowanie. */
    static String answer(double t) throws UnknownHostException {
        switch (scenario) {
            case "nx": if (t < 0.3) throw new UnknownHostException(HOST + ": NXDOMAIN"); return "198.51.100.90";
            case "stale": case "nostale": if (t > 0.9) throw new UnknownHostException(HOST + ": SERVFAIL"); return "198.51.100.80";
            default: return t < 0.3 ? "198.51.100.80" : "198.51.100.90";
        }
    }

    public static class Provider extends InetAddressResolverProvider {
        @Override public InetAddressResolver get(Configuration configuration) {
            InetAddressResolver builtin = configuration.builtinResolver();
            return new InetAddressResolver() {
                @Override public Stream<InetAddress> lookupByName(String host, LookupPolicy policy) throws UnknownHostException {
                    if (!host.equals(HOST)) return builtin.lookupByName(host, policy);
                    CALLS.incrementAndGet();
                    String ip = answer(now());
                    String[] p = ip.split("\\.");
                    byte[] b = new byte[4];
                    for (int i = 0; i < 4; i++) b[i] = (byte) Integer.parseInt(p[i]);
                    return Stream.of(InetAddress.getByAddress(host, b));
                }
                @Override public String lookupByAddress(byte[] addr) throws UnknownHostException { return builtin.lookupByAddress(addr); }
            };
        }
        @Override public String name() { return "lab-fake-dns"; }
    }

    static final String[][] SCENARIOS = {
        // nazwa, ttl, negative.ttl, stale.ttl
        {"ttl30", "30", "10", "0"},
        {"ttl2", "2", "10", "0"},
        {"ttl0", "0", "10", "0"},
        {"forever", "-1", "10", "0"},
        {"nx", "30", "2", "0"},
        {"nostale", "1", "10", "0"},
        {"stale", "1", "10", "10"},
    };

    static void child(String name) throws Exception {
        for (String[] s : SCENARIOS) {
            if (!s[0].equals(name)) continue;
            Security.setProperty("networkaddress.cache.ttl", s[1]);
            Security.setProperty("networkaddress.cache.negative.ttl", s[2]);
            Security.setProperty("networkaddress.cache.stale.ttl", s[3]);
        }
        scenario = name;
        List<String> out = new ArrayList<>();
        double[] samples = {0.0, 0.6, 1.2, 1.8, 2.4, 3.0};
        for (double at : samples) {
            while (now() < at) Thread.sleep(5);
            String r;
            try { r = InetAddress.getByName(HOST).getHostAddress(); }
            catch (UnknownHostException e) { r = "UnknownHost"; }
            out.add(r);
        }
        System.out.println(String.join(",", out) + ";" + CALLS.get());
    }

    public static void main(String[] args) throws Exception {
        if (args.length == 2 && args[0].equals("child")) { child(args[1]); return; }
        String java = ProcessHandle.current().info().command().orElse("java");
        String cp = System.getProperty("java.class.path");
        boolean json = args.length > 0 && args[0].equals("--json");
        StringBuilder sb = new StringBuilder("{");
        for (String[] s : SCENARIOS) {
            Process p = new ProcessBuilder(java, "-cp", cp, "lab.Lab", "child", s[0]).redirectErrorStream(true).start();
            String line = new String(p.getInputStream().readAllBytes()).trim();
            if (p.waitFor() != 0) throw new IllegalStateException(s[0] + ": " + line);
            String[] parts = line.split(";");
            String[] res = parts[0].split(",");
            int calls = Integer.parseInt(parts[1]);
            check(s[0], res, calls);
            if (json) {
                if (sb.length() > 1) sb.append(',');
                sb.append(String.format(Locale.ROOT, "\"%s\":{\"ttl\":%s,\"neg\":%s,\"stale\":%s,\"results\":[\"%s\"],\"calls\":%d}",
                        s[0], s[1], s[2], s[3], String.join("\",\"", res), calls));
            } else {
                System.out.printf(Locale.ROOT, "%-8s ttl=%-3s neg=%-3s stale=%-3s | %s | wywołań resolvera: %d%n",
                        s[0], s[1], s[2], s[3], String.join("  ", res), calls);
            }
        }
        System.out.println(json ? sb.append('}') : "Próbki w s: 0,0 0,6 1,2 1,8 2,4 3,0; zmiana .80→.90 po 0,3 s\nRESULT: OK");
    }

    static void check(String name, String[] r, int calls) {
        String old = "198.51.100.80", nw = "198.51.100.90", nx = "UnknownHost";
        String[] want = switch (name) {
            case "ttl30", "forever" -> new String[]{old, old, old, old, old, old};
            case "ttl2" -> new String[]{old, old, old, old, nw, nw};
            case "ttl0" -> new String[]{old, nw, nw, nw, nw, nw};
            case "nx" -> new String[]{nx, nx, nx, nx, nw, nw};
            case "nostale" -> new String[]{old, old, nx, nx, nx, nx};
            case "stale" -> new String[]{old, old, old, old, old, old};
            default -> throw new IllegalArgumentException(name);
        };
        if (!java.util.Arrays.equals(want, r)) throw new AssertionError(name + ": " + String.join(",", r));
    }
}
