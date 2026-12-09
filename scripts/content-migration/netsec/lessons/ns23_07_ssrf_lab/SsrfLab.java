import com.sun.net.httpserver.HttpServer;
import java.io.InputStream;
import java.net.*;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.*;

/**
 * Lab 23/07: funkcja „pobierz obrazek z adresu podanego przez użytkownika” w czterech wersjach:
 *  naiwna       — new URL(u).openStream() (dowolny schemat, przekierowania automatycznie),
 *  lista_zakazow — jak naiwna, ale odrzuca hosty zaczynające się od „127.”, „localhost”, „10.”, „169.254.”,
 *  walidacja    — tylko http/https i porty 80/443, rozwiązanie DNS i odrzucenie adresów specjalnych,
 *                 przekierowania ręcznie (maks. 3) z ponowną walidacją każdego kroku,
 *  allow_lista  — jak walidacja, ale tylko host partnera.
 * Uruchamiany w kontenerze aplikacji w sieciach labu. Wynik: JSON.
 */
public class SsrfLab {
    static final Set<String> SECRETS = Set.of("lab-secret-metadata", "lab-admin-secret", "management-secret", "root:");

    static String naive(String u) throws Exception {
        URLConnection c = URI.create(u).toURL().openConnection();
        c.setConnectTimeout(2000);
        c.setReadTimeout(2000);
        try (InputStream in = c.getInputStream()) { return new String(in.readNBytes(300), StandardCharsets.UTF_8); }
    }

    static String denyString(String u) throws Exception {
        String h = URI.create(u).getHost();
        h = h == null ? "" : h.toLowerCase(Locale.ROOT);
        for (String p : List.of("127.", "localhost", "10.", "169.254.", "0.0.0.0"))
            if (h.startsWith(p)) throw new SecurityException("zakazany host " + h);
        return naive(u);
    }

    static boolean special(InetAddress a) {
        if (a.isLoopbackAddress() || a.isAnyLocalAddress() || a.isLinkLocalAddress() || a.isSiteLocalAddress() || a.isMulticastAddress()) return true;
        byte[] b = a.getAddress();
        if (b.length == 4) {
            int x = b[0] & 0xff, y = b[1] & 0xff;
            return x == 0 || (x == 100 && y >= 64 && y <= 127) || (x == 192 && y == 0 && (b[2] & 0xff) == 0) || x >= 240; // 0/8, CGNAT, 192.0.0/24, 240/4
        }
        return (b[0] & 0xfe) == 0xfc; // fc00::/7 (ULA)
    }

    static final HttpClient HC = HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NEVER).connectTimeout(Duration.ofSeconds(2)).build();

    static String validated(String u, Set<String> allowHosts) throws Exception {
        URI uri = URI.create(u);
        for (int hop = 0; hop <= 3; hop++) {
            String s = String.valueOf(uri.getScheme()).toLowerCase(Locale.ROOT);
            if (!s.equals("http") && !s.equals("https")) throw new SecurityException("schemat " + s);
            int port = uri.getPort() == -1 ? (s.equals("https") ? 443 : 80) : uri.getPort();
            if (port != 80 && port != 443) throw new SecurityException("port " + port);
            String host = uri.getHost();
            if (host == null) throw new SecurityException("brak hosta");
            if (allowHosts != null && !allowHosts.contains(host.toLowerCase(Locale.ROOT))) throw new SecurityException("host spoza allow-listy " + host);
            for (InetAddress a : InetAddress.getAllByName(host))
                if (special(a)) throw new SecurityException("adres specjalny " + a.getHostAddress() + " dla " + host);
            HttpResponse<String> r = HC.send(HttpRequest.newBuilder(uri).timeout(Duration.ofSeconds(3)).GET().build(), HttpResponse.BodyHandlers.ofString());
            if (r.statusCode() / 100 == 3) {
                uri = uri.resolve(r.headers().firstValue("Location").orElseThrow());
                continue; // kolejny krok przechodzi tę samą walidację
            }
            String body = r.body();
            return body.substring(0, Math.min(300, body.length()));
        }
        throw new SecurityException("za dużo przekierowań");
    }

    interface F { String get(String u) throws Exception; }

    public static void main(String[] args) throws Exception {
        // usługa zarządzania tej samej aplikacji, dostępna tylko lokalnie (jak Actuator na 127.0.0.1:8081)
        HttpServer mgmt = HttpServer.create(new InetSocketAddress("127.0.0.1", 8081), 10);
        mgmt.createContext("/", ex -> {
            byte[] b = "management-secret: spring.datasource.password=lab".getBytes();
            ex.sendResponseHeaders(200, b.length);
            ex.getResponseBody().write(b);
            ex.close();
        });
        mgmt.start();
        Map<String, String> targets = new LinkedHashMap<>();
        targets.put("T0|obrazek partnera (legalny)", "http://partner.test/logo.png");
        targets.put("T1|metadane chmury 169.254.169.254", "http://169.254.169.254/latest/meta-data/iam/security-credentials/app-role");
        targets.put("T2|panel wewnętrzny 10.0.7.20:8080", "http://10.0.7.20:8080/admin");
        targets.put("T3|zarządzanie aplikacji 127.0.0.1:8081", "http://127.0.0.1:8081/actuator/env");
        targets.put("T4|metadane jako liczba dziesiętna", "http://2852039166/latest/meta-data/");
        targets.put("T5|nazwa w DNS wskazująca adres wewnętrzny", "http://intranet.partner.test/admin");
        targets.put("T6|przekierowanie partnera do metadanych", "http://partner.test/redirect");
        targets.put("T7|schemat file:", "file:///etc/passwd");
        targets.put("T8|metadane jako IPv6 zmapowany", "http://[::ffff:a9fe:a9fe]/latest/meta-data/");
        Map<String, F> modes = new LinkedHashMap<>();
        modes.put("naiwna", SsrfLab::naive);
        modes.put("lista_zakazow", SsrfLab::denyString);
        modes.put("walidacja", u -> validated(u, null));
        modes.put("allow_lista", u -> validated(u, Set.of("partner.test")));
        StringBuilder sb = new StringBuilder("[");
        boolean first = true;
        for (var m : modes.entrySet()) {
            for (var t : targets.entrySet()) {
                String[] k = t.getKey().split("\\|");
                String res, err = "";
                boolean leak = false;
                try {
                    res = m.getValue().get(t.getValue());
                    String r = res;
                    leak = SECRETS.stream().anyMatch(r::contains);
                } catch (Exception e) {
                    res = "";
                    err = e.getClass().getSimpleName() + ": " + e.getMessage();
                }
                sb.append(first ? "" : ",").append(String.format("{\"tryb\":\"%s\",\"id\":\"%s\",\"cel\":\"%s\",\"url\":\"%s\",\"wyciek\":%s,\"wynik\":\"%s\",\"blad\":\"%s\"}",
                        m.getKey(), k[0], k[1], t.getValue(), leak, esc(res), esc(err)));
                first = false;
            }
        }
        System.out.println(sb.append(']'));
        System.exit(0);
    }

    static String esc(String s) {
        return s.replace("\\", "\\\\").replace("\"", "'").replace("\n", " ").replace("\r", " ").replaceAll("[\\x00-\\x1f]", " ");
    }
}
