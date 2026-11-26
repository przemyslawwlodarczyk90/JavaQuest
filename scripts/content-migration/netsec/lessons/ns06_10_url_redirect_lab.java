// Laboratorium lekcji 06/10: parsery URL w JDK, przekierowania HttpClient i walidator open redirect.
// Tylko loopback i syntetyczne adresy. Uruchom (JDK 21+):
//   java scripts/content-migration/netsec/lessons/ns06_10_url_redirect_lab.java
//   java scripts/content-migration/netsec/lessons/ns06_10_url_redirect_lab.java --json   (sama tabela parserów)
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.InputStream;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.URL;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

public class UrlRedirectLab {

    static final String[] INPUTS = {
        "https://atlas.example/reports?id=7#top",
        "https://atlas.example@evil.example/login",
        "https://atlas.example.evil.example/",
        "https://evil.example#@atlas.example/",
        "https://evil.example?@atlas.example/",
        "https://ATLAS.Example:443/",
        "https://[::1]:8443/admin",
        "https://atlas_reports.example/",
        "http://2130706433/",
        "http://0x7f.1/",
        "//evil.example/path",
        "/\\evil.example/path",
        "https://atlas.example\\@evil.example/",
        "https://atlas.example/a/%2e%2e/admin",
        "https://atlas.example/search?q=a%2520b",
    };

    static String q(String s) {
        return s == null ? "null" : "\"" + s.replace("\\", "\\\\").replace("\"", "\\\"") + "\"";
    }

    static String uriRow(String in) {
        try {
            URI u = new URI(in);
            return "{\"host\":" + q(u.getHost()) + ",\"port\":" + u.getPort() + ",\"path\":" + q(u.getPath())
                + ",\"rawPath\":" + q(u.getRawPath()) + ",\"normalized\":" + q(u.normalize().getPath())
                + ",\"query\":" + q(u.getQuery()) + ",\"userInfo\":" + q(u.getUserInfo()) + "}";
        } catch (Exception e) {
            return "{\"error\":" + q(e.getClass().getSimpleName()) + "}";
        }
    }

    @SuppressWarnings("deprecation")
    static String urlRow(String in) {
        try {
            URL u = new URL(in);
            return "{\"host\":" + q(u.getHost()) + ",\"port\":" + u.getPort() + ",\"path\":" + q(u.getPath()) + "}";
        } catch (Exception e) {
            return "{\"error\":" + q(e.getClass().getSimpleName()) + "}";
        }
    }

    /** Bezpieczny cel powrotu: tylko ścieżka w tej samej aplikacji, bez schematu i hosta. */
    static String safeReturnTo(String candidate) {
        final String fallback = "/";
        if (candidate == null || candidate.isEmpty() || candidate.length() > 512) return fallback;
        if (!candidate.startsWith("/") || candidate.startsWith("//") || candidate.contains("\\")) return fallback;
        for (char c : candidate.toCharArray()) if (c < 0x21 || c == 0x7f) return fallback;
        try {
            URI u = new URI(candidate);
            if (u.getScheme() != null || u.getRawAuthority() != null) return fallback;
            String path = u.normalize().getPath();
            if (path == null || !path.startsWith("/") || path.startsWith("/..") || path.startsWith("//")) return fallback;
            return u.normalize().toString();
        } catch (Exception e) {
            return fallback;
        }
    }

    static int checks = 0;

    static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError(what);
        checks++;
    }

    public static void main(String[] args) throws Exception {
        if (args.length > 0 && args[0].equals("--json")) {
            List<String> rows = new ArrayList<>();
            for (String in : INPUTS) rows.add("{\"input\":" + q(in) + ",\"uri\":" + uriRow(in) + ",\"url\":" + urlRow(in) + "}");
            System.out.println("[" + String.join(",\n", rows) + "]");
            return;
        }
        System.out.println("== Parsery JDK ==");
        for (String in : INPUTS) System.out.printf("%-45s URI=%s%n%-45s URL=%s%n", in, uriRow(in), "", urlRow(in));

        check(new URI("https://atlas.example@evil.example/login").getHost().equals("evil.example"), "userinfo");
        check(new URI("https://atlas_reports.example/").getHost() == null, "underscore host");
        check(new URI("https://atlas.example/a/%2e%2e/admin").normalize().getPath().equals("/a/../admin"),
            "normalize nie dekoduje %2e przed usunięciem kropek");

        System.out.println("\n== Przekierowania HttpClient (Redirect.NORMAL) ==");
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        for (int code : new int[]{301, 302, 303, 307, 308}) {
            server.createContext("/r" + code, ex -> {
                ex.getRequestBody().readAllBytes();
                ex.getResponseHeaders().add("Location", "/echo");
                ex.sendResponseHeaders(code, -1);
                ex.close();
            });
        }
        java.util.concurrent.atomic.AtomicInteger loopHits = new java.util.concurrent.atomic.AtomicInteger();
        server.createContext("/loop", ex -> {
            loopHits.incrementAndGet();
            ex.getResponseHeaders().add("Location", "/loop");
            ex.sendResponseHeaders(302, -1);
            ex.close();
        });
        server.createContext("/to-https", ex -> {
            ex.getResponseHeaders().add("Location", "https://127.0.0.1:1/echo");
            ex.sendResponseHeaders(302, -1);
            ex.close();
        });
        server.createContext("/echo", ex -> {
            byte[] body;
            try (InputStream in = ex.getRequestBody()) {
                body = in.readAllBytes();
            }
            byte[] out = (ex.getRequestMethod() + " body=" + body.length).getBytes(StandardCharsets.UTF_8);
            ex.sendResponseHeaders(200, out.length);
            ex.getResponseBody().write(out);
            ex.close();
        });
        server.start();
        String base = "http://127.0.0.1:" + server.getAddress().getPort();
        HttpClient client = HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NORMAL).build();
        HttpClient never = HttpClient.newHttpClient();
        try {
            String[] expected = {"GET body=0", "GET body=0", "GET body=0", "POST body=10", "POST body=10"};
            int[] codes = {301, 302, 303, 307, 308};
            for (int i = 0; i < codes.length; i++) {
                HttpRequest post = HttpRequest.newBuilder(URI.create(base + "/r" + codes[i]))
                    .POST(HttpRequest.BodyPublishers.ofString("amount=100")).build();
                HttpResponse<String> r = client.send(post, HttpResponse.BodyHandlers.ofString());
                System.out.printf("POST %d -> %s%n", codes[i], r.body());
                check(r.body().equals(expected[i]), "metoda po " + codes[i]);
            }
            HttpResponse<String> raw = never.send(HttpRequest.newBuilder(URI.create(base + "/r302")).build(),
                HttpResponse.BodyHandlers.ofString());
            System.out.println("Redirect.NEVER (domyślny) -> status " + raw.statusCode() + ", Location " + raw.headers().firstValue("Location").orElse("-"));
            check(raw.statusCode() == 302, "domyślnie bez podążania");
            HttpResponse<String> loop = client.send(HttpRequest.newBuilder(URI.create(base + "/loop")).build(),
                HttpResponse.BodyHandlers.ofString());
            System.out.println("Pętla /loop -> po limicie klient zwraca status " + loop.statusCode() + ", żądań na serwerze: " + loopHits.get());
            check(loop.statusCode() == 302, "limit przekierowań");
            check(loopHits.get() == 5, "domyślnie 5 żądań łącznie (jdk.httpclient.redirects.retrylimit)");
            try {
                HttpResponse<String> up = client.send(HttpRequest.newBuilder(URI.create(base + "/to-https")).build(),
                    HttpResponse.BodyHandlers.ofString());
                System.out.println("http -> https przy NORMAL: status " + up.statusCode());
            } catch (IOException e) {
                // NORMAL pozwala na http -> https; port 1 nie odpowiada, więc spodziewany błąd połączenia.
                System.out.println("http -> https przy NORMAL: klient próbował podążyć (" + e.getClass().getSimpleName() + ")");
                checks++;
            }
        } finally {
            server.stop(0);
        }

        System.out.println("\n== Walidator returnTo ==");
        String[][] cases = {
            {"/reports?id=7", "/reports?id=7"},
            {"/a/../reports", "/reports"},
            {"https://evil.example/", "/"},
            {"//evil.example/", "/"},
            {"/\\evil.example/", "/"},
            {"/%2F%2Fevil.example", "/"},
            {"javascript:alert(1)", "/"},
            {"/../../etc", "/"},
            {"/ok\r\nSet-Cookie:x=1", "/"},
            {"reports", "/"},
        };
        for (String[] c : cases) {
            String got = safeReturnTo(c[0]);
            System.out.printf("%-28s -> %s%n", c[0].replace("\r", "\\r").replace("\n", "\\n"), got);
            check(got.equals(c[1]), "returnTo " + c[0]);
        }
        System.out.println("\nchecks=" + checks + "\nRESULT: OK");
    }
}
