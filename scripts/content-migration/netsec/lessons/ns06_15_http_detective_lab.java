// Boss Lab 06/15: API Atlasu z sześcioma błędami HTTP (tryb BROKEN) i poprawkami (tryb FIXED).
// Dziesięć sond zbiera dowody przez prawdziwe żądania na loopbacku: nagłówki, ciasteczka, przekierowania,
// CORS, pierwszy bajt strumienia SSE i liczbę połączeń TCP (licznik w lokalnym proxy).
// Uruchom (JDK 21+): java scripts/content-migration/netsec/lessons/ns06_15_http_detective_lab.java [--json]
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.CookieManager;
import java.net.CookiePolicy;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;

public class HttpDetectiveLab {

    static boolean fixed;

    static void send(HttpExchange ex, int status, String body) throws IOException {
        byte[] b = body.getBytes(StandardCharsets.UTF_8);
        if (!fixed) ex.getResponseHeaders().set("Connection", "close");                 // błąd 6: brak keep-alive
        ex.sendResponseHeaders(status, b.length == 0 ? -1 : b.length);
        if (b.length > 0) ex.getResponseBody().write(b);
        ex.close();
    }

    static String session(HttpExchange ex) {
        String c = ex.getRequestHeaders().getFirst("Cookie");
        if (c == null) return null;
        for (String part : c.split(";")) if (part.trim().startsWith("SESSION=")) return part.trim().substring(8);
        return null;
    }

    static int startApi() throws IOException {
        HttpServer s = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
        s.createContext("/login", ex -> {
            ex.getRequestBody().readAllBytes();
            String user = ex.getRequestURI().getQuery().replace("user=", "");
            ex.getResponseHeaders().add("Set-Cookie", "SESSION=" + user + "; HttpOnly; SameSite=Lax; Path=" + (fixed ? "/" : "/login")); // błąd 2
            String proto = fixed ? ex.getRequestHeaders().getFirst("X-Forwarded-Proto") : "http";                  // błąd 3
            String host = ex.getRequestHeaders().getFirst("X-Forwarded-Host");
            ex.getResponseHeaders().add("Location", fixed ? "/panel" : proto + "://" + host + "/panel");
            send(ex, fixed ? 303 : 302, "");
        });
        s.createContext("/api/me", ex -> {
            String origin = ex.getRequestHeaders().getFirst("Origin");
            if (origin != null) {                                                                     // błąd 4
                if (fixed) {
                    ex.getResponseHeaders().add("Vary", "Origin");
                    if (origin.equals("https://app.atlas.example")) ex.getResponseHeaders().add("Access-Control-Allow-Origin", origin);
                } else {
                    ex.getResponseHeaders().add("Access-Control-Allow-Origin", origin);
                }
                ex.getResponseHeaders().add("Access-Control-Allow-Credentials", "true");
            }
            if (ex.getRequestMethod().equals("OPTIONS")) { send(ex, 204, ""); return; }
            String user = session(ex);
            if (user == null) { send(ex, 401, ""); return; }
            ex.getResponseHeaders().add("Cache-Control", fixed ? "private, no-store" : "public, max-age=300"); // błąd 1
            send(ex, 200, "{\"user\":\"" + user + "\"}");
        });
        s.createContext("/api/events", ex -> {
            ex.getResponseHeaders().add("Content-Type", "text/event-stream");
            ex.getResponseHeaders().add("Cache-Control", "no-cache");
            ex.sendResponseHeaders(200, 0);
            OutputStream out = ex.getResponseBody();
            try {
                if (fixed) { out.write(": keepalive\n\n".getBytes()); out.flush(); }               // błąd 5
                Thread.sleep(900);
                out.write("id: 1\ndata: {\"graded\":true}\n\n".getBytes());
                out.flush();
            } catch (Exception ignored) {
            } finally {
                ex.close();
            }
        });
        s.start();
        return s.getAddress().getPort();
    }

    /** Proxy TCP liczące połączenia (dowód keep-alive). */
    static final AtomicInteger connections = new AtomicInteger();

    static int startCountingProxy(int backend) throws IOException {
        ServerSocket ss = new ServerSocket(0, 50, InetAddress.getLoopbackAddress());
        Thread.ofVirtual().start(() -> {
            while (true) {
                try {
                    Socket c = ss.accept();
                    connections.incrementAndGet();
                    Socket u = new Socket(InetAddress.getLoopbackAddress(), backend);
                    Thread.ofVirtual().start(() -> pump(c, u));
                    Thread.ofVirtual().start(() -> pump(u, c));
                } catch (IOException e) {
                    return;
                }
            }
        });
        return ss.getLocalPort();
    }

    static void pump(Socket from, Socket to) {
        try (from; to) {
            InputStream in = from.getInputStream();
            OutputStream out = to.getOutputStream();
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) >= 0) { out.write(buf, 0, n); out.flush(); }
        } catch (IOException ignored) {
        }
    }

    /** Współdzielony cache pośrednika: zapisuje odpowiedzi public z max-age, ignoruje private/no-store. */
    static final Map<String, String> sharedCache = new LinkedHashMap<>();

    static String viaSharedCache(HttpClient http, String url, String cookie) throws Exception {
        if (sharedCache.containsKey(url)) return sharedCache.get(url) + " (z cache)";
        HttpResponse<String> r = http.send(HttpRequest.newBuilder(URI.create(url)).header("Cookie", cookie).build(),
            HttpResponse.BodyHandlers.ofString());
        String cc = r.headers().firstValue("Cache-Control").orElse("");
        if (cc.contains("public") && !cc.contains("no-store") && !cc.contains("private")) sharedCache.put(url, r.body());
        return r.body();
    }

    static Map<String, String> probes(String base) throws Exception {
        Map<String, String> p = new LinkedHashMap<>();
        HttpClient plain = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).build();
        HttpResponse<String> me = plain.send(HttpRequest.newBuilder(URI.create(base + "/api/me")).header("Cookie", "SESSION=ala").build(),
            HttpResponse.BodyHandlers.ofString());
        p.put("Cache-Control odpowiedzi /api/me", me.headers().firstValue("Cache-Control").orElse("(brak)"));
        sharedCache.clear();
        viaSharedCache(plain, base + "/api/me", "SESSION=ala");
        p.put("Co widzi bartek przez współdzielony cache", viaSharedCache(plain, base + "/api/me", "SESSION=bartek"));

        CookieManager jar = new CookieManager(null, CookiePolicy.ACCEPT_ALL);
        HttpClient browser = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).cookieHandler(jar).build();
        HttpResponse<String> login = browser.send(HttpRequest.newBuilder(URI.create(base + "/login?user=ala"))
            .header("X-Forwarded-Proto", "https").header("X-Forwarded-Host", "atlas.example")
            .POST(HttpRequest.BodyPublishers.ofString("user=ala")).build(), HttpResponse.BodyHandlers.ofString());
        String setCookie = login.headers().firstValue("Set-Cookie").orElse("");
        p.put("Atrybut Path ciasteczka SESSION", setCookie.replaceAll(".*Path=([^;]*).*", "$1"));
        HttpResponse<String> after = browser.send(HttpRequest.newBuilder(URI.create(base + "/api/me")).build(), HttpResponse.BodyHandlers.ofString());
        p.put("Status /api/me po zalogowaniu", String.valueOf(after.statusCode()));
        p.put("Status odpowiedzi na POST /login", String.valueOf(login.statusCode()));
        p.put("Nagłówek Location po logowaniu za proxy TLS", login.headers().firstValue("Location").orElse("(brak)"));

        HttpResponse<String> evil = plain.send(HttpRequest.newBuilder(URI.create(base + "/api/me"))
            .method("OPTIONS", HttpRequest.BodyPublishers.noBody()).header("Origin", "https://evil.example")
            .header("Access-Control-Request-Method", "GET").build(), HttpResponse.BodyHandlers.ofString());
        p.put("Allow-Origin dla Origin: https://evil.example", evil.headers().firstValue("Access-Control-Allow-Origin").orElse("(brak)"));
        HttpResponse<String> app = plain.send(HttpRequest.newBuilder(URI.create(base + "/api/me")).header("Origin", "https://app.atlas.example")
            .header("Cookie", "SESSION=ala").build(), HttpResponse.BodyHandlers.ofString());
        p.put("Vary w odpowiedzi CORS", app.headers().firstValue("Vary").orElse("(brak)"));

        long t0 = System.nanoTime();
        try (InputStream in = plain.send(HttpRequest.newBuilder(URI.create(base + "/api/events")).build(), HttpResponse.BodyHandlers.ofInputStream()).body()) {
            in.read();
        }
        long ms = (System.nanoTime() - t0) / 1_000_000;
        p.put("Pierwszy bajt strumienia SSE", ms < 400 ? "poniżej 400 ms" : "po ponad 800 ms ciszy");

        connections.set(0);
        HttpClient pooled = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).build();
        for (int i = 0; i < 5; i++)
            pooled.send(HttpRequest.newBuilder(URI.create(base + "/api/me")).header("Cookie", "SESSION=ala").build(), HttpResponse.BodyHandlers.discarding());
        p.put("Połączenia TCP dla 5 kolejnych żądań", String.valueOf(connections.get()));
        return p;
    }

    public static void main(String[] args) throws Exception {
        Map<String, Map<String, String>> results = new LinkedHashMap<>();
        for (boolean f : new boolean[]{false, true}) {
            fixed = f;
            int api = startApi();
            int proxy = startCountingProxy(api);
            results.put(f ? "FIXED" : "BROKEN", probes("http://127.0.0.1:" + proxy));
        }
        Map<String, String> b = results.get("BROKEN"), x = results.get("FIXED");
        List<String> keys = new ArrayList<>(b.keySet());
        if (!b.get("Co widzi bartek przez współdzielony cache").contains("ala") || x.get("Co widzi bartek przez współdzielony cache").contains("ala"))
            throw new AssertionError("cache");
        if (!b.get("Status /api/me po zalogowaniu").equals("401") || !x.get("Status /api/me po zalogowaniu").equals("200")) throw new AssertionError("cookie");
        if (!b.get("Nagłówek Location po logowaniu za proxy TLS").startsWith("http://")) throw new AssertionError("redirect");
        if (!b.get("Allow-Origin dla Origin: https://evil.example").equals("https://evil.example") || !x.get("Allow-Origin dla Origin: https://evil.example").equals("(brak)"))
            throw new AssertionError("cors");
        if (b.get("Pierwszy bajt strumienia SSE").equals(x.get("Pierwszy bajt strumienia SSE"))) throw new AssertionError("sse");
        if (!b.get("Połączenia TCP dla 5 kolejnych żądań").equals("5") || !x.get("Połączenia TCP dla 5 kolejnych żądań").equals("1"))
            throw new AssertionError("keep-alive " + b.get("Połączenia TCP dla 5 kolejnych żądań") + "/" + x.get("Połączenia TCP dla 5 kolejnych żądań"));
        for (String k : keys) if (b.get(k).equals(x.get(k))) throw new AssertionError("sonda bez różnicy: " + k);
        if (args.length > 0 && args[0].equals("--json")) {
            List<String> rows = new ArrayList<>();
            for (String k : keys) rows.add("{\"probe\":" + q(k) + ",\"broken\":" + q(b.get(k)) + ",\"fixed\":" + q(x.get(k)) + "}");
            System.out.println("[" + String.join(",\n", rows) + "]");
        } else {
            System.out.printf("%-46s %-32s %s%n", "Sonda", "BROKEN", "FIXED");
            for (String k : keys) System.out.printf("%-46s %-32s %s%n", k, b.get(k), x.get(k));
            System.out.println("\nWszystkie 10 sond różni się między trybami; 6 błędów potwierdzonych.\nRESULT: OK");
        }
        System.exit(0);
    }

    static String q(String s) { return "\"" + s.replace("\\", "\\\\").replace("\"", "\\\"") + "\""; }
}
